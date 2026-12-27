"""Regression tests for the crawler without external requests."""
import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("monitor_sources", ROOT / "scripts/monitor-sources.py")
monitor = importlib.util.module_from_spec(spec)
spec.loader.exec_module(monitor)
URL = "https://example.org/news"
SRC = {"url": URL, "names": ["公式番組"], "cast_ids": ["a"], "kinds": ["direct"], "origins": ["sources"], "method": "http"}
BASE = '<html><head><title>番組のお知らせ</title></head><body><main><h1>番組情報</h1><p>' + "番組の公式お知らせを掲載しています。" * 15 + '</p><a href="/event/1?utm_source=test">12月27日 朗読劇出演</a></main></body></html>'
NEXT = BASE.replace("</main>", '<a href="/event/2">新番組 受付開始</a></main>')

class Fake:
    def __init__(self, body=BASE, code=200):
        self.body, self.code = body, code
    def fetch(self, url, prev):
        if self.code == 403:
            raise PermissionError("HTTP 403")
        if self.code == 304:
            return {"status": 304, "final_url": url}
        return {"status": 200, "data": self.body, "content_type": "text/html", "final_url": url, "etag": "v1", "last_modified": None}

class MonitorTest(unittest.TestCase):
    def test_registry_covers_cast(self):
        sources, cast, _ = monitor.build_sources(ROOT)
        self.assertEqual(len(cast), 16)
        self.assertEqual(len({s["url"] for s in sources}), len(sources))
        for cid in cast:
            self.assertTrue(any(cid in s["cast_ids"] and s["method"] == "http" for s in sources))
            self.assertTrue(any(cid in s["cast_ids"] and s["method"] == "ai_x" for s in sources))
        self.assertTrue(any("bbc" in " ".join(s["names"]).lower() or "bigbridge" in s["url"] for s in sources))

    def test_change_failure_recovery(self):
        r, state, entry = monitor.check_source(SRC, {}, Fake(), [], "t1")
        self.assertEqual(r["status"], "baseline")
        self.assertEqual(entry["candidate_links"][0]["url"], "https://example.org/event/1")
        r, state2, entry = monitor.check_source(SRC, state, Fake(code=403), [], "t2")
        self.assertEqual(r["status"], "failed")
        self.assertEqual(state, state2)
        self.assertIsNone(entry)
        self.assertEqual(r["last_success"], "t1")
        r, state3, entry = monitor.check_source(SRC, state2, Fake(NEXT), [], "t3")
        self.assertEqual(r["status"], "changed")
        self.assertEqual([x["title"] for x in entry["candidate_links"]], ["新番組 受付開始"])
        self.assertNotEqual(state3["digest"], state["digest"])
        r, _, entry = monitor.check_source(SRC, state3, Fake(code=304), [], "t4")
        self.assertEqual(r["status"], "unchanged")
        self.assertIsNone(entry)

    def test_text_only_update_and_dynamic_page(self):
        _, state, _ = monitor.check_source(SRC, {}, Fake(), [], "t1")
        r, _, entry = monitor.check_source(SRC, state, Fake(BASE.replace("12月27日", "12月28日")), [], "t2")
        self.assertEqual(r["status"], "changed")
        self.assertIn("12月28日", entry["candidate_links"][0]["title"])
        r, state2, _ = monitor.check_source(SRC, state, Fake("<html><body>Enable JavaScript</body></html>"), [], "t3")
        self.assertEqual(r["status"], "failed")
        self.assertEqual(state, state2)

    def test_xhtml_is_not_rss(self):
        page = '<?xml version="1.0"?><!DOCTYPE html>' + BASE.replace("番組情報", "番組情報 & イベント")
        result = monitor.extract(page, "application/xhtml+xml", URL, SRC, [])
        self.assertEqual(result["links"][0]["url"], "https://example.org/event/1")
        self.assertEqual(result["title"], "番組のお知らせ")

    def test_rss_and_deferred(self):
        rss = '<rss><channel><item><title>新しい配信</title><link>https://example.org/video/1</link><pubDate>2026-12-27</pubDate></item></channel></rss>'
        parsed = monitor.extract(rss, "application/rss+xml", URL, SRC, [])
        self.assertEqual(parsed["links"][0]["title"], "新しい配信")
        r, _, entry = monitor.check_source(SRC | {"method": "ai_x"}, {}, None, [], "t")
        self.assertEqual(r["status"], "deferred_ai")
        self.assertIsNone(entry)

    def test_queue_persists_and_ack_removes_only_reviewed(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            site = root / "fukuoka-trip-deploy"
            site.mkdir()
            (site / "cast-directory.js").write_text('window.HATSUBOSHI_CAST = Object.freeze([{"id":"a","name":"テスト","xHandle":"test","sources":[{"name":"番組","url":"https://example.org/news"}]}]);\nwindow.HATSUBOSHI_OFFICIAL = Object.freeze({"sources":[]});')
            (site / "news-data.js").write_text("window.HATSUBOSHI_INFO = [];")
            monitor.run(root, Fake(), workers=1)
            path = root / "reports/source-monitor-queue.json"
            initial = json.loads(path.read_text())["pending"]
            self.assertEqual(len(initial), 1)
            monitor.run(root, Fake(NEXT), workers=1)
            items = json.loads(path.read_text())["pending"]
            self.assertEqual(len(items), 2)
            monitor.write_json(root / "reports/source-monitor-reviewed.json", {"reviewed_ids": [initial[0]["id"]]})
            monitor.run(root, Fake(code=304), workers=1)
            remaining = json.loads(path.read_text())["pending"]
            self.assertEqual(len(remaining), 1)
            self.assertEqual(remaining[0]["type"], "changed")
            self.assertEqual(remaining[0]["candidate_links"][0]["title"], "新番組 受付開始")

if __name__ == "__main__":
    unittest.main()
