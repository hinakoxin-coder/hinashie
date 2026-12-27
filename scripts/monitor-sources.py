#!/usr/bin/env python3
"""Public source polling only. Candidates are NOT publishable news until verified."""
import argparse
import concurrent.futures
import hashlib
import ipaddress
import json
import re
import socket
import threading
import time
from collections import Counter, defaultdict
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import parse_qsl, urlencode, urljoin, urlsplit, urlunsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener
from urllib.robotparser import RobotFileParser
from xml.etree import ElementTree
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
JST = ZoneInfo("Asia/Tokyo")
UA = "HatsuboshiScheduleMonitor/1.0 (+https://github.com/hinakoxin-coder/hinashie)"
MAX_BYTES = 12_000_000
MAX_LINKS = 100
TIMEOUT = 12
X_HOSTS = {"x.com", "twitter.com", "www.x.com", "www.twitter.com", "mobile.twitter.com", "t.co"}
KEYWORDS = re.compile(r"出演|イベント|ラジオ|配信|公開収録|公開録音|ライブ|朗読|特典会|コラボ|チケット|販売|受付|締切|予約|応募|抽選|受注|入金|ゲスト|番組|ガシャ|生放送|お知らせ|ニュース|NEWS|LIVE|EVENT|SCHEDULE|news|event|schedule|ticket|broadcast|radio|(?:\d{1,2}月\d{1,2}日)|(?:20\d{2}[./-]\d{1,2}[./-]\d{1,2})", re.I)
NAV = re.compile(r"^(?:ホーム|TOP|HOME|もっと見る|一覧|次へ|前へ|ログイン|会員登録|お問い合わせ|プライバシーポリシー|利用規約|シェア|公式サイト|詳細|こちら|more|next|back|privacy|contact)$", re.I)
BLOCKED_TEXT = re.compile(r"(?:enable javascript|javascriptを有効|access denied|just a moment|checking your browser|robot check|captcha|アクセスが拒否|アクセス制限)", re.I)

def timestamp():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")

def normalize(s):
    return re.sub(r"\s+", " ", s or "").strip()

def digest(s):
    return hashlib.sha256(s.encode("utf-8")).hexdigest()

def canonical(url, base=""):
    try:
        p = urlsplit(urljoin(base, url))
        if p.scheme != "https" or not p.hostname or p.username or p.password or p.port not in (None, 443):
            return None
        query = [(k, v) for k, v in parse_qsl(p.query, keep_blank_values=True)
                 if not k.lower().startswith("utm_") and k.lower() not in {"fbclid", "gclid"}]
        return urlunsplit(("https", p.hostname.lower(), p.path or "/", urlencode(query, doseq=True), ""))
    except (ValueError, TypeError):
        return None

def read_assignment(path, key):
    # The shared browser registry uses JSON literals inside Object.freeze or direct assignment.
    content = path.read_text(encoding="utf-8")
    start = re.search(r"window\." + re.escape(key) + r"\s*=\s*(?:Object\.freeze\(\s*)?", content)
    if not start:
        raise ValueError(f"Missing registry assignment: {key}")
    return json.JSONDecoder().raw_decode(content[start.end():])[0]

def build_sources(root=ROOT, today=None):
    today = today or datetime.now(JST).date().isoformat()
    path = root / "fukuoka-trip-deploy" / "cast-directory.js"
    cast = read_assignment(path, "HATSUBOSHI_CAST")
    official = read_assignment(path, "HATSUBOSHI_OFFICIAL")
    news = read_assignment(root / "fukuoka-trip-deploy" / "news-data.js", "HATSUBOSHI_INFO")
    ids = {p["id"] for p in cast}
    if not cast or len(ids) != len(cast):
        raise ValueError("Cast registry empty or duplicate IDs")
    people = {p["id"]: p["name"] for p in cast}
    aliases = sorted({p["name"] for p in cast} | {p.get("role", "").replace(" 役", "") for p in cast} | {"学園アイドルマスター", "学マス", "初星学園"} - {""})
    aliases = [x for x in aliases if x]
    sources = {}

    def add(item, cast_ids=(), kind="direct", origin="registry"):
        u = canonical(item.get("url", ""))
        if not u:
            return
        if urlsplit(u).hostname in {"www.youtube.com", "youtube.com"}:
            match = re.match(r"/channel/(UC[\w-]+)(?:/|$)", urlsplit(u).path)
            if match:
                # Channel RSS is a public feed; upcoming streams not in RSS still require AI search.
                add({"name": item.get("name", "") + " RSS", "url": "https://www.youtube.com/feeds/videos.xml?channel_id=" + match[1]}, cast_ids, kind, "youtube-feed")
        src = sources.setdefault(u, {"url": u, "names": set(), "cast_ids": set(), "kinds": set(), "origins": set()})
        src["names"].add(item.get("name") or item.get("title") or u)
        src["cast_ids"].update(set(cast_ids) & ids)
        src["kinds"].add(kind)
        src["origins"].add(origin)

    for p in cast:
        cid = [p["id"]]
        for field in ("sources", "recurring", "programs", "discoverySources"):
            for item in p.get(field, []):
                kind = "discovery" if field == "discoverySources" or item.get("confidence") == "discovery" else "direct"
                add(item, cid, kind, field)
        if p.get("xHandle"):
            add({"name": p["name"] + " 本人X", "url": "https://x.com/" + p["xHandle"]}, cid, "direct", "cast-x")
    for field, kind in (("sources", "gakumas"), ("sharedCastSources", "shared"), ("discoverySources", "discovery-shared")):
        for item in official.get(field, []):
            add(item, (), kind, field)
    if official.get("xUrl"):
        add({"name": official["name"] + " X", "url": official["xUrl"]}, (), "gakumas", "official-x")

    # Watch already announced upcoming shows and their registration rounds, even when the
    # purchase starts before today. Follow source links, not arbitrary URLs found in HTML.
    future = [row for row in news if max(row.get("eventDate") or "", row.get("eventEndDate") or "") >= today]
    linked_rounds = {rid for row in future for rid in row.get("registrationIds", [])}
    watch_rows = [row for row in news if row in future or row.get("registrationId") in linked_rounds]
    for row in watch_rows:
        add({"name": row.get("title", ""), "url": row.get("url", "")}, row.get("castIds", []), "event-detail", "upcoming")
        for link in row.get("relatedUrls", []):
            add({"name": link.get("label", "") + " / " + row.get("title", ""), "url": link.get("url", "")}, row.get("castIds", []), "event-detail", "upcoming-link")

    items = [{k: sorted(v) if isinstance(v, set) else v for k, v in src.items()} for src in sources.values()]
    for item in items:
        host = urlsplit(item["url"]).hostname
        item["method"] = "ai_x" if host in X_HOSTS else (
            "ai_video" if host in {"youtube.com", "www.youtube.com", "youtu.be", "m.youtube.com"} and "/feeds/" not in item["url"] else "http")
    return sorted(items, key=lambda x: x["url"]), people, aliases

class Page(HTMLParser):
    SKIP = {"script", "style", "noscript", "template", "svg", "nav", "footer", "header"}
    BLOCK = {"p", "li", "div", "article", "section", "h1", "h2", "h3", "h4", "tr", "br", "dt", "dd", "time"}
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.skip = []
        self.parts = []
        self.title = []
        self.in_title = False
        self.anchor = None
        self.links = []
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in self.SKIP:
            self.skip.append(tag)
        if self.skip:
            return
        if tag == "title":
            self.in_title = True
        if tag in self.BLOCK:
            self.parts.append(" ")
        if tag == "a":
            if self.anchor:
                self.handle_endtag("a")
            self.anchor = {"url": attrs.get("href", ""), "texts": [attrs.get("aria-label") or attrs.get("title") or ""]}
        if tag == "img" and self.anchor:
            self.anchor["texts"].append(attrs.get("alt") or "")
    def handle_endtag(self, tag):
        if self.skip:
            if tag == self.skip[-1]:
                self.skip.pop()
            return
        if tag == "title":
            self.in_title = False
        if tag in self.BLOCK:
            self.parts.append(" ")
        if tag == "a" and self.anchor:
            self.links.append((self.anchor["url"], normalize(" ".join(self.anchor["texts"]))))
            self.anchor = None
    def handle_data(self, data):
        if self.skip:
            return
        if self.in_title:
            self.title.append(data)
        else:
            self.parts.append(data)
        if self.anchor:
            self.anchor["texts"].append(data)
    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        self.handle_endtag(tag)

def extract(raw, content_type, url, source, aliases):
    # XHTML is HTML, not a feed. Some Japanese shops serve an XML declaration
    # and XHTML markup that is not valid XML (for example unescaped ampersands).
    is_feed = ("rss" in content_type or "atom" in content_type or
               re.search(r"^\s*(?:<\?xml[^>]*>\s*)?<(?:rss|feed|rdf:RDF)\b", raw[:2000], re.I))
    if is_feed:
        tree = ElementTree.fromstring(raw)
        title = ""
        links = []
        texts = []
        for entry in tree.iter():
            tag = entry.tag.rsplit("}", 1)[-1]
            if tag not in {"item", "entry"}:
                continue
            fields = {}
            for child in entry:
                k = child.tag.rsplit("}", 1)[-1]
                if k == "link" and child.attrib.get("rel", "alternate") != "alternate":
                    continue
                fields[k] = child.attrib.get("href") or normalize(" ".join(child.itertext()))
            label = fields.get("title", "")
            links.append((fields.get("link", ""), label))
            texts.append(" ".join((label, fields.get("published", fields.get("pubDate", "")), fields.get("updated", ""))))
        body = normalize(" ".join(texts))
        title = "RSS/Atom"
        if not links:
            raise ValueError("empty or unsupported feed")
    elif "html" in content_type or re.search(r"<(?:!doctype\s+html|html)\b", raw[:2000], re.I):
        parser = Page()
        parser.feed(raw)
        parser.close()
        body, title, links = normalize("".join(parser.parts)), normalize(" ".join(parser.title)), parser.links
        if len(body) < 120 or (len(body) < 1200 and BLOCKED_TEXT.search(body + " " + title)):
            raise ValueError("empty, access restricted or JavaScript-only content")
    else:
        raise ValueError("unsupported content type; requires alternate source")
    names = [x.replace(" ", "").replace("　", "") for x in aliases]
    broad = not any(k in source["kinds"] for k in ("direct", "event-detail", "discovery", "gakumas"))
    candidates = {}
    for href, label in links:
        u = canonical(href, url)
        if not u or u == url or len(label) < 3 or NAV.fullmatch(label):
            continue
        compact = label.replace(" ", "").replace("　", "")
        match = any(name in compact for name in names)
        if not (match or (not broad and KEYWORDS.search(label)) or title == "RSS/Atom"):
            continue
        # A URL with multiple meaningful labels retains a stable, richer candidate.
        candidate = {"url": u, "title": label[:180]}
        if u not in candidates or len(candidate["title"]) > len(candidates[u]["title"]):
            candidates[u] = candidate
    ordered = sorted(candidates.values(), key=lambda x: (not any(n in x["title"].replace(" ", "") for n in names), x["url"]))
    # Preserve the digest of the entire extracted page even if link candidates exceed the limit.
    return {"title": title[:180], "digest": digest(body + "\n" + json.dumps(ordered, ensure_ascii=False, sort_keys=True)),
            "links": ordered[:MAX_LINKS], "link_count": len(ordered), "text_length": len(body)}

def public_host(url):
    p = urlsplit(url)
    if not canonical(url):
        raise ValueError("only public HTTPS URLs are allowed")
    for entry in socket.getaddrinfo(p.hostname, 443, type=socket.SOCK_STREAM):
        if not ipaddress.ip_address(entry[4][0]).is_global:
            raise ValueError("non-public address rejected")

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None

class PublicClient:
    def __init__(self):
        self.lock = threading.Lock()
        self.host_locks = defaultdict(threading.Lock)
        self.robots = {}
        self.host_blocked = {}
        self.last = {}
        self.opener = build_opener(NoRedirect())
    def _request(self, url, headers):
        public_host(url)
        response = self.opener.open(Request(url, headers={"User-Agent": UA, "Accept": "text/html,application/xhtml+xml,application/rss+xml,application/atom+xml,application/xml;q=0.9,*/*;q=0.1", **headers}), timeout=TIMEOUT)
        with response:
            data = response.read(MAX_BYTES + 1)
            if len(data) > MAX_BYTES:
                raise ValueError("response exceeds size limit")
            return data, response.headers
    def _robot(self, origin):
        if origin in self.robots:
            existing = self.robots[origin]
            if isinstance(existing, Exception):
                raise existing
            return existing
        robot = RobotFileParser(origin + "/robots.txt")
        try:
            target = origin + "/robots.txt"
            for _ in range(4):
                try:
                    data, _ = self._request(target, {})
                    robot.parse(data.decode("utf-8", "replace").splitlines())
                    break
                except HTTPError as exc:
                    if exc.code in (404, 410):
                        robot.parse(["User-agent: *", "Disallow:"])
                        break
                    if exc.code in (301, 302, 303, 307, 308):
                        next_target = canonical(exc.headers.get("Location", ""), target)
                        if not next_target or next_target == target:
                            raise ValueError("robots.txt invalid redirect") from exc
                        target = next_target
                        continue
                    raise ValueError(f"robots.txt not accessible (HTTP {exc.code})") from exc
            else:
                raise ValueError("robots.txt too many redirects")
        except Exception as exc:
            self.robots[origin] = exc
            raise
        self.robots[origin] = robot
        return robot
    def fetch(self, url, previous):
        original = url
        for _ in range(5):
            p = urlsplit(url)
            host = p.hostname
            with self.lock:
                host_lock = self.host_locks[host]
            with host_lock:
                if host in self.host_blocked:
                    raise PermissionError(self.host_blocked[host])
                origin = "https://" + host
                robot = self._robot(origin)
                if not robot.can_fetch(UA, url):
                    raise PermissionError("robots.txt disallows this path")
                rate = robot.request_rate(UA)
                requested = max(1, robot.crawl_delay(UA) or 0, rate.seconds / rate.requests if rate and rate.requests else 0)
                # Long crawl delays are honored by deferring the source, not hammering it.
                if requested > 30:
                    raise PermissionError("crawl delay exceeds daily polling budget")
                time.sleep(max(0, requested - (time.monotonic() - self.last.get(host, 0))))
                headers = {}
                if previous.get("final_url") == url and previous.get("digest"):
                    if previous.get("etag"):
                        headers["If-None-Match"] = previous["etag"]
                    if previous.get("last_modified"):
                        headers["If-Modified-Since"] = previous["last_modified"]
                try:
                    data, response_headers = self._request(url, headers)
                    return {"status": 200, "data": data.decode(response_headers.get_content_charset() or "utf-8", errors="replace"),
                            "content_type": response_headers.get("Content-Type", ""), "final_url": url,
                            "etag": response_headers.get("ETag"), "last_modified": response_headers.get("Last-Modified")}
                except HTTPError as exc:
                    if exc.code == 429:
                        self.host_blocked[host] = "HTTP 429: remaining requests deferred until next run"
                    if exc.code == 304 and headers:
                        return {"status": 304, "final_url": url}
                    if exc.code in (301, 302, 303, 307, 308):
                        target = canonical(exc.headers.get("Location", ""), url)
                        if not target or target == url or urlsplit(target).hostname in X_HOSTS:
                            raise ValueError("unsupported redirect") from exc
                        url = target
                        continue
                    raise
                finally:
                    self.last[host] = time.monotonic()
        raise ValueError(f"too many redirects from {original}")

def change_entry(source, old, new, now):
    if old.get("digest") == new["digest"]:
        return None
    previous = {x["url"]: x["title"] for x in old.get("links", [])}
    current = {x["url"]: x["title"] for x in new["links"]}
    return {"id": digest(source["url"] + "|" + old.get("digest", "") + "|" + new["digest"] + "|" + now)[:24],
            "source_url": source["url"], "final_url": new["final_url"], "source_names": source["names"],
            "cast_ids": source["cast_ids"], "kinds": source["kinds"], "observed_at": now,
            "type": "changed" if old.get("digest") else "baseline",
            "page_title": new["title"], "candidate_links": [x for x in new["links"] if previous.get(x["url"]) != x["title"]],
            "removed_links": [{"url": u, "title": t} for u, t in previous.items() if u not in current],
            "candidate_total": new["link_count"], "truncated": new["link_count"] > MAX_LINKS,
            "note": "Candidate only; open primary announcement and verify dates/participants before publishing. Removed links are not proof of cancellation."}

def check_source(source, old, client, aliases, now):
    result = {**source, "checked_at": now, "last_success": old.get("last_success")}
    if source["method"] != "http":
        return result | {"status": "deferred_ai", "reason": "X and dynamic video listings need separate AI search"}, old, None
    try:
        response = client.fetch(source["url"], old)
        if response["status"] == 304:
            return result | {"status": "unchanged", "http_status": 304, "last_success": now}, old | {"last_success": now}, None
        page = extract(response["data"], response["content_type"], response["final_url"], source, aliases)
        new = page | {k: response[k] for k in ("final_url", "etag", "last_modified")} | {"last_success": now}
        entry = change_entry(source, old, new, now)
        status = entry["type"] if entry else "unchanged"
        return result | {"status": status, "http_status": 200, "last_success": now, "final_url": new["final_url"],
                         "candidate_count": new["link_count"], "truncated": new["link_count"] > MAX_LINKS}, new, entry
    except Exception as exc:
        # Retain the last successful fingerprint; a blocked source is NOT "no news".
        return result | {"status": "failed", "reason": normalize(str(exc))[:240],
                         "http_status": getattr(exc, "code", None)}, old, None

def load_json(path, default):
    if not path.exists():
        return default
    return json.loads(path.read_text(encoding="utf-8"))

def write_json(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    tmp.replace(path)

def write_records(path, header, key, records):
    # One JSON record per line makes the GitHub file API usable with line ranges.
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".tmp")
    prefix = json.dumps(header, ensure_ascii=False, separators=(",", ":"))[:-1]
    if header:
        prefix += ","
    lines = [prefix + json.dumps(key) + ":["]
    lines.extend(json.dumps(record, ensure_ascii=False, separators=(",", ":")) + ("," if i < len(records)-1 else "") for i, record in enumerate(records))
    lines.append("]}")
    tmp.write_text("\n".join(lines) + "\n", encoding="utf-8")
    tmp.replace(path)

def run(root=ROOT, client=None, workers=8, dry_plan=False):
    sources, people, aliases = build_sources(root)
    if dry_plan:
        return {"sources": len(sources), "methods": dict(Counter(s["method"] for s in sources)),
                "cast": {name: sum(cid in s["cast_ids"] for s in sources) for cid, name in people.items()}}
    reports = root / "reports"
    state_path = reports / "source-monitor-state.json"
    queue_path = reports / "source-monitor-queue.json"
    ack_path = reports / "source-monitor-reviewed.json"
    latest_path = reports / "source-monitor-latest.json"
    index_path = reports / "source-monitor-index.json"
    state = load_json(state_path, {"schema": 1, "sources": {}})
    old_states = state["sources"]
    queue = load_json(queue_path, {"schema": 1, "pending": []})
    reviewed = set(load_json(ack_path, {"reviewed_ids": []})["reviewed_ids"])
    pending = {x["id"]: x for x in queue["pending"] if x["id"] not in reviewed}
    now = timestamp()
    client = client or PublicClient()
    results = []
    new_states = dict(old_states)
    def task(src):
        return check_source(src, old_states.get(src["url"], {}), client, aliases, now)
    with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as pool:
        for result, new, entry in pool.map(task, sources):
            results.append(result)
            if new:
                new_states[result["url"]] = new
            if entry:
                pending[entry["id"]] = entry
    by_cast = {}
    for cid, name in people.items():
        individual = [r for r in results if cid in r["cast_ids"]]
        by_cast[cid] = {"name": name, "registered": len(individual), "statuses": dict(Counter(r["status"] for r in individual)),
                        "failed_urls": [r["url"] for r in individual if r["status"] == "failed"],
                        "deferred_urls": [r["url"] for r in individual if r["status"] == "deferred_ai"]}
    summary = {"schema": 1, "started_at": now, "finished_at": timestamp(), "date_jst": datetime.now(JST).date().isoformat(),
               "status_counts": dict(Counter(r["status"] for r in results)), "sources_total": len(results),
               "by_cast": by_cast, "pending_count": len(pending), "results": results,
               "note": "HTTP success means only public content fetched; it does not establish complete event coverage. AI must independently search all cast, especially X and inaccessible/dynamic sources."}
    write_json(state_path, {"schema": 1, "sources": new_states})
    # Changed pages first, before initial baselines. Each entry has a stable index for reading.
    ordered = sorted(pending.values(), key=lambda x: (x["type"] != "changed", x["observed_at"], x["id"]))
    write_records(queue_path, {"schema": 1}, "pending", ordered)
    write_records(latest_path, {k: v for k, v in summary.items() if k != "results"}, "results", results)
    index = [{"id": x["id"], "queue_line": i + 2, "type": x["type"], "observed_at": x["observed_at"],
              "url": x["source_url"], "cast_ids": x["cast_ids"], "first_title": x["candidate_links"][0]["title"] if x["candidate_links"] else x["page_title"],
              "candidate_count": len(x["candidate_links"]), "truncated": x["truncated"]} for i, x in enumerate(ordered)]
    write_records(index_path, {"schema": 1, "started_at": now, "date_jst": summary["date_jst"],
                "status_counts": summary["status_counts"], "pending_count": len(ordered)}, "pending_index", index)
    return {k: summary[k] for k in ("date_jst", "status_counts", "sources_total", "pending_count")}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--plan", action="store_true", help="List configured source coverage without network requests or writes")
    parser.add_argument("--workers", type=int, default=8)
    args = parser.parse_args()
    if not 1 <= args.workers <= 12:
        parser.error("workers must be between 1 and 12")
    print(json.dumps(run(workers=args.workers, dry_plan=args.plan), ensure_ascii=False, indent=2))

if __name__ == "__main__":
    main()
