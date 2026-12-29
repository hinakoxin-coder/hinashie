#!/usr/bin/env python3
"""Synchronize playlist metadata through the official YouTube Data API; never download media."""
import json, os, re, sys
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen
PATH = Path(__file__).resolve().parents[1] / "fukuoka-trip-deploy" / "video-data.json"
ID = re.compile(r"^[\w-]{11}$")
GENRES = [("カラオケ", ("カラオケ",)), ("イベント", ("イベント", "バースデー")), ("特典・おまけ", ("特典", "オマケ", "おまけ")), ("番組本編", ("後半パート", "前半パート")), ("企画・まとめ", ("失敗集", "まとめ")), ("番組関連", ("収録模様", "収録風景"))]
def api(resource, params, key):
    url = "https://www.googleapis.com/youtube/v3/" + resource + "?" + urlencode({**params, "key":key})
    try:
        with urlopen(url, timeout=30) as r:
            result = json.load(r)
    except Exception as exc:
        # Avoid logging a request URL containing the API key.
        raise RuntimeError("YouTube API " + type(exc).__name__ + " for " + resource) from None
    if "error" in result:
        raise RuntimeError("YouTube API rejected " + resource)
    return result
def all_items(playlist, request):
    items, seen_tokens, token = [], set(), None
    while True:
        params={"part":"snippet,contentDetails","playlistId":playlist["id"],"maxResults":50}
        if token: params["pageToken"]=token
        page=request("playlistItems", params)
        items.extend(page.get("items", []))
        nxt=page.get("nextPageToken")
        if not nxt: return items
        if nxt in seen_tokens: raise RuntimeError("Repeated pagination token")
        seen_tokens.add(nxt); token=nxt
def duration(value):
    m=re.fullmatch(r"PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?",value or "")
    if not m:return ""
    h,mi,s=(int(x or 0) for x in m.groups())
    return f"{h}:{mi:02}:{s:02}" if h else f"{mi}:{s:02}"
def infer(title, description, host_names, known_names):
    text=title+" "+description
    cast=list(dict.fromkeys(host_names+[n for n in known_names if n in text]))
    genre=next((g for g,words in GENRES if any(w in title for w in words)), "未分類")
    return cast,genre
def sync(old, request, now):
    old_by={v["id"]:v for v in old["videos"]}
    known=list(dict.fromkeys(n for v in old["videos"] for n in v.get("cast",[])))
    memberships, order, snippets, added_dates, publish_dates = {}, [], {}, {}, {}
    scanned=0
    for pl in old["playlists"]:
        items=all_items(pl,request)
        scanned+=len(items)
        for item in items:
            s=item.get("snippet",{})
            vid=item.get("contentDetails",{}).get("videoId") or s.get("resourceId",{}).get("videoId")
            if not vid or not ID.fullmatch(vid): raise RuntimeError("Invalid video ID in playlist")
            if vid not in memberships: order.append(vid); memberships[vid]=[]
            if pl["id"] not in memberships[vid]:memberships[vid].append(pl["id"])
            snippets.setdefault(vid,s)
            if s.get("publishedAt"): added_dates[vid]=max(added_dates.get(vid,""),s["publishedAt"])
            published=item.get("contentDetails",{}).get("videoPublishedAt")
            if published:publish_dates[vid]=published
    metadata={}
    for i in range(0,len(order),50):
        result=request("videos",{"part":"snippet,contentDetails,status","id":",".join(order[i:i+50])})
        for item in result.get("items",[]):metadata[item["id"]]=item
    playlists={p["id"]:p for p in old["playlists"]}
    videos=[]
    for vid in order:
        pl=playlists[memberships[vid][0]]
        prior=old_by.get(vid,{})
        meta=metadata.get(vid)
        snippet=(meta or {}).get("snippet",snippets[vid])
        title=snippet.get("title") or prior.get("title") or "未取得"
        # A deleted/private placeholder must not replace a previously known title.
        if not meta: title=prior.get("title") or title
        desc=snippet.get("description","")
        cast,genre=infer(title,desc,pl.get("cast",[]),known)
        entry={**prior,"id":vid,"title":title,"duration":duration((meta or {}).get("contentDetails",{}).get("duration")) or prior.get("duration",""),
          "program":pl["title"],"cast":cast,"genre":genre,"playlistIds":memberships[vid],"availability":"listed" if meta else "unavailable",
          "tagSource":"auto","chapters":prior.get("chapters",[]),
          "publishedAt":(meta or {}).get("snippet",{}).get("publishedAt") or publish_dates.get(vid) or prior.get("publishedAt"),
          "playlistAddedAt":added_dates.get(vid) or prior.get("playlistAddedAt"),
          "firstSeenAt":prior.get("firstSeenAt") or (now if not prior else None),
          "category":prior.get("category") or pl.get("category") or ("イベント・舞台裏" if genre=="イベント" else "番組・配信")}
        if prior.get("tagSource")=="manual":
            for k in ("cast","program","genre","tagSource"):
                if k in prior:entry[k]=prior[k]
        videos.append(entry)
    for vid,prior in old_by.items():
        if vid not in memberships:videos.append({**prior,"availability":"removed"})
    if len({v["id"] for v in videos})!=len(videos):raise RuntimeError("Duplicate video IDs")
    return {**old,"checkedAt":now,"videos":videos}, {"scanned":scanned,"listed":len(order),"unavailable":sum(v["availability"]=="unavailable" for v in videos),"created":sum(v["id"] not in old_by for v in videos),"removed":sum(v["availability"]=="removed" for v in videos)}
def main():
    key=os.environ.get("YOUTUBE_DATA_API_KEY")
    if not key:
        print("SKIPPED: YOUTUBE_DATA_API_KEY is not configured. Existing catalog retained.")
        return
    old=json.loads(PATH.read_text(encoding="utf-8"))
    now=datetime.now(timezone.utc).isoformat(timespec="seconds")
    new,stats=sync(old,lambda endpoint,params:api(endpoint,params,key),now)
    temp=PATH.with_suffix(".tmp")
    temp.write_text(json.dumps(new,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    temp.replace(PATH);print(json.dumps(stats))
if __name__=="__main__":main()
