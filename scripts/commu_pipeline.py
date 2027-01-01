#!/usr/bin/env python3
"""Public YouTube inventory + source-grounded, unverified multimodal drafts.
No video downloads, no raw transcripts, no credentials in outputs.
"""
from __future__ import annotations
import argparse
import base64
import subprocess
import tempfile
import time
import datetime as dt
import json
import os
from pathlib import Path
import re
import sys
import urllib.error
import urllib.parse
import unicodedata
import urllib.request
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1] / "fukuoka-trip-deploy" / "commu"
CHANNEL = "UChLB1dKDWzGjYxJkzWv-7YA"
PILOT = "-RXnJy-lTLQ"
MODEL = "gemini-helium"
FALLBACK_MODEL = "gemini-3.8-flash"
LITE_MODEL = "gemini-3.5-flash-lite"
VERSION = "2026-12-28-v9"
STEP3_VERSION = "2026-12-29-turn-pilot-v2"
STEP3_END = 270
VIDEO_ID = re.compile(r"^[A-Za-z0-9_-]{11}$")
CATEGORIES = {
    "hatsuboshi": r"初星コミュ|初星編|初星学園コミュ",
    "affection": r"親愛度|親愛コミュ",
    "event": r"イベントコミュ|イベントストーリー",
    "music": r"楽曲コミュ|楽曲ストーリー",
    "support": r"サポートコミュ|サポートカード|サポカ.*コミュ",
}
PRIORITY = ("event","affection","music","support","hatsuboshi")
# Explicit public full-story sources supplement the usual uploads channel.
MAIN_SOURCES = {
    "Jf60QjzKNMM": (1, 1, r"第1章.*第3章"),
    "CTPvlF7ZhZU": (4, 1, r"4章\s*1\s*[~～〜-]\s*5話"),
}
def main_order(v):
    if v.get("category")!="hatsuboshi":return (999,999)
    if v["videoId"] in MAIN_SOURCES:return MAIN_SOURCES[v["videoId"]][:2]
    title=unicodedata.normalize("NFKC",v.get("title",""))
    m=re.search(r"(\d+)\s*章\s*(\d+)?",title)
    return (int(m[1]),int(m[2] or 1)) if m else (998,998)

def main_gate(root,rows):
    # Keep later chapters already collected, but advance new main-story work in order.
    available={v["videoId"]:v for v in rows}
    ordered={v["videoId"]:v for v in rows if v["category"]=="hatsuboshi"}
    for vid in MAIN_SOURCES:ordered.setdefault(vid,{"videoId":vid,"category":"hatsuboshi"})
    for v in sorted(ordered.values(),key=main_order):
        if v["videoId"] not in available:return None
        d=read(root/"drafts"/(v["videoId"]+".json"),{})
        if any(not d.get("windows",{}).get(str(w["startSec"]),{}).get("coverage") for w in windows(v["durationSeconds"])):
            return v["videoId"]
    return ""

CLIP_PATTERN = re.compile(r"切り抜き|shorts|ショート(?:動画|切り抜き)?|パロディ|名場面|反応集|ボイスまとめ|ホーム会話|カワイイところ|かわいいところ",re.I)
MAX_DAY_SECONDS = 28800
WINDOW = 60
OVERLAP = 3
MAX_ATTEMPTS = 3

class ApiFailure(Exception):
    def __init__(self, status, reason="api_error"):
        self.status, self.reason = status, reason
        super().__init__(f"{reason} ({status})")

def read(path, default):
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else default

def write(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    tmp.replace(path)

def now():
    return dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")

def day():
    return dt.datetime.now(ZoneInfo("America/Los_Angeles")).date().isoformat()

def request_json(url, *, headers=None, data=None, timeout=100):
    req = urllib.request.Request(url, headers=headers or {}, data=None if data is None else json.dumps(data).encode(), method="GET" if data is None else "POST")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as res:
            return json.load(res)
    except urllib.error.HTTPError as exc:
        # Only whitelist error classifications; never expose provider messages, body or key.
        if exc.code==429:
            # Only classify structured quota identifiers. Never log error bodies.
            try:
                details=json.loads(exc.read(65536))["error"]["details"]
                if any("perday" in str(v.get("quotaId","")).lower() for item in details for v in item.get("violations",[])):
                    raise ApiFailure(429,"daily_quota") from None
            except (ValueError,KeyError,AttributeError,TypeError,OSError): pass
        raise ApiFailure(exc.code, {400:"invalid_request",401:"authentication_failed",403:"permission_or_quota",404:"not_found",429:"quota_or_rate_limit",503:"temporary_unavailable",502:"temporary_unavailable",504:"temporary_unavailable"}.get(exc.code,"api_error")) from None
    except (TimeoutError, urllib.error.URLError) as exc:
        reason=getattr(exc,"reason",exc)
        if isinstance(reason,TimeoutError) or "timed out" in str(reason).lower():
            raise ApiFailure("timeout","request_timeout") from None
        raise ApiFailure("network","transport_or_json_failure") from None
    except (OSError, ValueError):
        raise ApiFailure("network", "transport_or_json_failure") from None

class YouTube:
    def __init__(self, key):
        self.key = key
    def get(self, resource, **params):
        return request_json("https://www.googleapis.com/youtube/v3/" + resource + "?" + urllib.parse.urlencode(params), headers={"x-goog-api-key": self.key}, timeout=45)

def seconds(value):
    m = re.fullmatch(r"P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?", value or "")
    if not m: return None
    d,h,mn,s = map(lambda a:int(a or 0), m.groups())
    return d*86400+h*3600+mn*60+s

def classify(title):
    matches = [key for key, expr in CATEGORIES.items() if re.search(expr, title, re.I)]
    return matches[0] if len(matches) == 1 else "unknown"

def commu_candidate(v):
    """Only recognized story videos, never generic uploads, shorts or highlights."""
    return (v.get("availability")=="public" and (v.get("durationSeconds") or 0)>=90
            and v.get("category") in PRIORITY and not v.get("possibleClip")
            and not CLIP_PATTERN.search(v.get("title","")))

def playlist_categories(api,records):
    # Use the channel's categorized playlists to discover otherwise ambiguous full stories.
    # Playlist membership alone does not establish that a video is a full commu.
    refs={}
    def pages(resource,**params):
        token=None;seen=set()
        while True:
            page=api.get(resource,**params,**({"pageToken":token} if token else {}))
            yield page.get("items",[])
            token=page.get("nextPageToken")
            if not token:return
            if token in seen:raise ApiFailure("pagination","repeated_playlist_page")
            seen.add(token)
    for items in pages("playlists",part="snippet",channelId=CHANNEL,maxResults=50):
        for item in items:
            title=item.get("snippet",{}).get("title","");cat=classify(title)
            if cat not in PRIORITY or CLIP_PATTERN.search(title):continue
            for videos in pages("playlistItems",part="contentDetails",playlistId=item["id"],maxResults=50):
                for v in videos:
                    vid=v.get("contentDetails",{}).get("videoId")
                    if vid not in records:continue
                    refs.setdefault(vid,[]).append({"playlistId":item["id"],"title":title,"category":cat})
    for vid,row in records.items():
        row["commuPlaylists"]=refs.get(vid,[])
        if row.get("category")=="unknown":
            cats={p["category"] for p in refs.get(vid,[])}
            if len(cats)==1 and re.search(r"コミュ|全話|話まとめ|話\s*まとめ|エピソード|第[０-９0-9]+話",row.get("title","")):
                row["category"]=next(iter(cats));row["categoryBasis"]="commu_playlist_and_title"
    return sum(bool(v.get("commuPlaylists")) for v in records.values())

def fair_order(tasks,max_requests):
    """Advance each category, reserving regular slots for unresolved observations."""
    pending={cat:[] for cat in PRIORITY}
    retries=[]
    for task in tasks:
        if task[0]:retries.append(task)
        else:pending[task[1]["category"]].append(task)
    ordered=[]
    while any(pending.values()):
        for cat in PRIORITY:
            if pending[cat]:ordered.append(pending[cat].pop(0))
    retries.sort(key=lambda t:read(t[2],{}).get("windows",{}).get(str(t[3]["startSec"]),{}).get("lastAttemptDay",""))
    return interleave(ordered,retries,max(1,max_requests))

def interleave(primary,secondary,stride,first=None):
    # Once either queue is exhausted, take all remaining work from the other.
    combined=[]
    index=0
    for item in secondary:
        n=first if first is not None else stride-1
        first=None
        combined.extend(primary[index:index+n])
        index+=n
        combined.append(item)
    combined.extend(primary[index:])
    return combined

def progress_key(root,v):
    if v["category"]=="hatsuboshi":return (PRIORITY.index(v["category"]),*main_order(v))
    d=read(root/"drafts"/(v["videoId"]+".json"),{})
    missing=v["durationSeconds"]-(d.get("processedSeconds") or 0)
    # Finish short tails of started videos before starting more in that category.
    return (PRIORITY.index(v["category"]),not bool(d.get("windows")),
            missing if d.get("windows") else 0,v["videoId"]!=PILOT)

def inventory_scan(api, previous):
    records = {x["videoId"]: dict(x) for x in previous.get("videos", [])}
    seen = set()
    scan = {"status":"partial","scannedAt":now(),"listed":0,"resolved":0}
    try:
        channel = api.get("channels", part="contentDetails", id=CHANNEL)
        uploads = channel["items"][0]["contentDetails"]["relatedPlaylists"]["uploads"]
        token, tokens = None, set()
        while True:
            params = {"part":"snippet,contentDetails","playlistId":uploads,"maxResults":50}
            if token: params["pageToken"] = token
            page = api.get("playlistItems", **params)
            ids = []
            for item in page["items"]:
                vid = item["contentDetails"]["videoId"]
                if not VIDEO_ID.fullmatch(vid) or vid in seen: continue
                seen.add(vid); ids.append(vid)
                old = records.get(vid,{})
                title = item["snippet"].get("title","")
                records[vid] = {**old,"videoId":vid,"url":"https://www.youtube.com/watch?v="+vid,
                    "title":old.get("title") or title,"category":old.get("category",classify(title)),
                    "availability":"pending_metadata","lastSeenAt":scan["scannedAt"]}
            if ids:
                details = api.get("videos",part="snippet,contentDetails,status",id=",".join(ids))
                for item in details["items"]:
                    vid = item["id"]
                    if vid not in ids: continue
                    old = records[vid]; sn = item["snippet"]
                    duration = seconds(item["contentDetails"].get("duration"))
                    availability = "public" if item["status"].get("privacyStatus") == "public" and duration and sn.get("channelId")==CHANNEL else "unavailable"
                    records[vid] = {**old,"title":sn["title"],"category":classify(sn["title"]),
                        "publishedAt":sn.get("publishedAt"),"durationSeconds":duration,
                        "availability":availability,"metadataStatus":"youtube_api",
                        "possibleClip":bool(CLIP_PATTERN.search(sn["title"]))}
                    scan["resolved"] += 1
            token = page.get("nextPageToken")
            if not token: break
            if token in tokens: raise ApiFailure("pagination","repeated_page")
            tokens.add(token)
        for vid,row in records.items():
            if vid not in seen: row["availability"]="not_in_current_uploads"
            elif row["availability"]=="pending_metadata": row["availability"]="metadata_unavailable"
        scan["status"]="complete"
        try:
            scan["playlistMatched"]=playlist_categories(api,records)
            scan["playlistStatus"]="complete"
        except (ApiFailure,KeyError,IndexError,TypeError):scan["playlistStatus"]="unavailable"
        try:
            details=api.get("videos",part="snippet,contentDetails,status",id=",".join(MAIN_SOURCES))
            for item in details["items"]:
                vid=item["id"]
                if vid not in MAIN_SOURCES:continue
                sn=item["snippet"]; title=sn["title"]; duration=seconds(item["contentDetails"].get("duration"))
                if not re.search(MAIN_SOURCES[vid][2],unicodedata.normalize("NFKC",title)) or item["status"].get("privacyStatus")!="public" or not duration:continue
                records[vid]={**records.get(vid,{}),"videoId":vid,"url":"https://www.youtube.com/watch?v="+vid,
                    "title":title,"category":"hatsuboshi","publishedAt":sn.get("publishedAt"),"durationSeconds":duration,
                    "availability":"public","metadataStatus":"youtube_api","possibleClip":False,"sourceChannelId":sn.get("channelId"),
                    "lastSeenAt":scan["scannedAt"]}
            scan["mainStorySources"]=sum(records.get(vid,{}).get("availability")=="public" for vid in MAIN_SOURCES)
        except (ApiFailure,KeyError,IndexError,TypeError):scan["mainStorySources"]=0
        for row in records.values():row["commuEligible"]=bool(commu_candidate(row))
    except (ApiFailure, KeyError, IndexError, TypeError) as exc:
        scan["reason"] = str(exc) if isinstance(exc,ApiFailure) else "unexpected_youtube_response"
    scan["listed"]=len(seen)
    return {"schemaVersion":1,"channelId":CHANNEL,"scan":scan,"videos":sorted(records.values(),key=lambda v:(v.get("publishedAt") or "",v["videoId"]),reverse=True)}

def windows(duration):
    return [{"startSec":s,"endSec":min(s+WINDOW,duration),"clipStartSec":max(0,s-OVERLAP),"clipEndSec":min(s+WINDOW+OVERLAP,duration)} for s in range(0,duration,WINDOW)]

def bins(window):
    a=window["startSec"]; b=window["endSec"]
    return [(s,min(s+10,b)) for s in range(a,b,10)]

def obj(properties):
    return {"type":"object","properties":properties,"required":list(properties)}
def string_enum(*values): return {"type":"string","enum":list(values)}
S={"type":"string"}; I={"type":"integer"}
COVERAGE_SCHEMA = obj({"startSec":I,"endSec":I,"frames":string_enum("readable","unclear","unavailable"),
    "audio":string_enum("clear","unclear","unavailable"),"dialogue":string_enum("present","none","uncertain"),
    "missingDetail":S})
EVIDENCE_SCHEMA = obj({"startSec":I,"endSec":I,"speaker":S,"speakerScreenLabel":S,"speakerBasis":string_enum("screen_label","visual_audio","audio_only","unclear"),
    "target":S,"mentioned":S,"scene":S,"location":S,"storyTime":S,"paraphrase":S,
    "wordingBasis":string_enum("screen_audio_agree","screen_only","audio_only","conflict","unclear","not_applicable"),
    "visualCue":S,"audioSummary":S,"audioCue":S,"tone":S,"speechKind":string_enum("speech","action","recollection","quotation","hearsay","unknown"),
    "phrase":S,"phraseScope":string_enum("sentence","excerpt","none"),"phraseKind":string_enum("self","address","ending","habit","hesitation","other","none"),"uncertainty":S})
SCHEMA = obj({"coverage":{"type":"array","items":COVERAGE_SCHEMA},"evidence":{"type":"array","items":EVIDENCE_SCHEMA}})

STEP3_SCHEMA = obj({"timeBasis":string_enum("video_absolute"),"coverage":{"type":"array","items":obj({**COVERAGE_SCHEMA["properties"],"dialogueStarts":I})},
                    "evidence":{"type":"array","items":obj({**EVIDENCE_SCHEMA["properties"],"dialogueStart":{"type":"boolean"}})}})

def build_step3_prompt(video,w):
    off=w["clipStartSec"]
    expected=bins(w)
    return f"""学園アイドルマスターの映像観察。JSONのみ、日本語。
元動画の担当時刻は {w['startSec']}〜{w['endSec']} 秒。渡すクリップの元動画上の範囲は {off}〜{w['clipEndSec']} 秒。
クリップ0秒は元動画{off}秒に対応し、クリップ内の担当範囲は {w['startSec']-off}〜{w['endSec']-off} 秒。前後は文脈だけ。もし入力が元動画全体として提示されていれば元動画の担当時刻を直接読む。冒頭場面を担当範囲に移し替えない。
すべての startSec/endSec は元動画の絶対秒で返す。timeBasis は video_absolute。例：クリップ内{w['startSec']-off}秒は元動画{w['startSec']}秒なので startSec={w['startSec']}。同じオフセットを二重に足さない。範囲を確認できないときは内容を推測せず missingDetail に理由を書く。
1. まず画面の名前欄と台詞欄の切替を順に追う。10秒ごとに発言開始数 dialogueStarts を独立に数える（選択肢・独白・音声のみの発言も含む、演出や表示途中の文字増加は含めない）。不確かなら -1。担当開始前から続く発言は数えない。coverage は元動画の各絶対区間 {expected} を返す。
2. 各発言開始を1件の evidence にする。短い相づちや同じ人の次の台詞も別件。10秒区間単位の要約や複数発言の結合は禁止。開始順、整数の元動画絶対秒、担当範囲に収める（開始が範囲外なら記録しない）。行動だけの観察は speechKind=action とする。選択肢は話者なし、speechKind=action、dialogueStarts に含める。選択肢以外の行動は数えない。dialogueStart は発言・独白・選択肢なら true、それ以外の行動のみ false。
3. 毎回現在の画面の実際の名前欄だけを speakerScreenLabel に書き、speaker は同じ表記。画面に立っている人物・会話で呼ばれた人物・前の発言者を話者と推測しない。要旨にも確認できた名前の表記だけを使う。名前をフルネームに推測補完しない。読めなければ空欄、speaker=不明、speakerBasis=unclear。名前が表示されない音声のみの発言も人物不明なら不明。target（話しかける相手）と mentioned（言及先）は根拠がある場合のみ、推測しない。
4. paraphrase は台詞の転載ではなく発言ごとの具体的な独自要旨（220文字以内）。誰が何を言ったか、条件・否定・理由・固有名詞・問いと答えを保持。一般的な人物評や別の発言を混ぜない。scene はその会話の議題、tone は観察可能な呼称・口調、visualCue は見えた動作のみ。思い込みで補わない。作中時点・場所は明示された場合のみ。
5. 画面と音声は独立に確認する。audioSummary は聞こえた内容の独自要旨40文字以内、audioCue は声の特徴40文字以内。確認できない時は空欄。両方一致=screen_audio_agree、画面だけ=screen_only、音声のみ=audio_only、相違=conflict。相違や判読不可は uncertainty に書く。音声を画面から補わない。
6. phrase は明瞭な画面から関係性の根拠となる短い一節（24文字以内、20秒に最大1件、計3件まで）。確実な場合のみ、他は空・none。連続台本・全文・歌詞・音楽は抽出しない。
7. 最後に coverage の開始数と各区間の evidence 開始数を照合。足りない時は再確認し、読めない箇所は missingDetail に時間と理由を記す。数を合わせるために発言を作らない。問題なしなら missingDetail/uncertainty は空文字。"""

def build_prompt(video, w, recheck=False):
    if w.get("step3Pilot"): return build_step3_prompt(video,w)
    off=w["clipStartSec"]
    expected=[(a-off,b-off) for a,b in bins(w)]
    hints=w.get("sampleTimes",[])
    hint=f"以前の発言区間（相対秒）{hints}。実際の音声と画面に合う範囲だけ時刻を再利用。異なる場合は映像を優先。" if hints else ""
    return f"""学園アイドルマスターのコミュの根拠を抽出する。これは {w['clipStartSec']}〜{w['clipEndSec']} 秒の映像と音声。
対象はクリップ内相対秒 {w['startSec']-off}〜{w['endSec']-off}、周辺3秒は話の文脈だけ。{hint}
前提（ユーザー提供の整理方針）：初星コミュと親愛度コミュは別世界線。初星学園の入学から翌冬までの1年間には夏・冬のHIFがある。イベント・サポートは同年の出来事として扱うが、特定の世界線・季節・順番は描写が裏付ける場合のみ記載。楽曲も所属する世界線は推定しない。実装日は通常の時系列の目安だが動画投稿日は実装日と区別。親愛度STEP1は初公演、STEP2はNIA、STEP3は夏のHIF、STEP4は冬のHIF。イベント・サポートは会話の季節や大会への言及から時期を判断できる場合のみ記録。回想・劇中劇・内心と現時点の出来事を分離。要旨には解析状況、字幕、読み取り方法や確度を書かず、それらは専用項目へ。
自由記述は全て日本語。paraphraseは発言内容の短い要旨とし、台詞の原文を引用しない。coverage.missingDetailとuncertaintyは実際の欠落・読めない文字・矛盾だけを記入し、問題がなければ必ず空文字。場面の説明や要約はここに書かない。
必ず相対秒（クリップ冒頭0秒）で記録。coverageは正確に次の区間を全て返す: {expected}。
最優先は考察や人物像の編集ではなく、後から他の視点でも使える観察記録を蓄積すること。重要そうな発言だけを選ばず、画面の台詞欄が切り替わるたび、発言・反応・独白・選択肢・ナレーションを時刻順に別々の根拠として残す。同じ話者の連続した異なる発言もまとめない。音声のみの発言も別に記録する。映像の名前表示・セリフ欄・表情・動作と音声を照合。
paraphraseは原文の転載ではなく、発言ごとの具体的な独自要旨を220文字以内で記録する。誰が何を認めたか、理由、条件、固有名詞、対象、否定、程度、時制、問いと返答、話の順序を落とさない。挨拶や相づちも意味・反応がある場合は残す。人物評・関係性の推論・話の総括より観察自体を優先する。分からない部分を補完しない。抜粋を採用しなかった発言も要旨・話者・時刻・言い方を保持する。
coverage.missingDetailは各10秒の末尾まで、発言や描写の抜けがないか点検し、飛ばした箇所や部分的にしか読めなかった箇所はその時間範囲と欠けた要素を記録する。映像が読み取れたことと、すべての発言を記録できたことを混同しない。
話者名は画面表示を優先、外見だけで確定しない。表示された名前が判読できない場合は話者を不明とし、推測で既知人物に寄せない。speakerScreenLabelには実際に画面の名前欄で読めた表記だけを記録し、画面に表示がない場合は空欄にする。speakerと混同しない。文字が読めない場合は音だけで漢字を当てず未確認にする。既知の人物名であっても外見・タイトル・音声の推測を根拠に画面名を捏造しない。選択肢はaction、話者なしとして、直前の人物に帰属させない。話者名を勝手にフルネームに補わず、毎回、現在のゲーム画面の話者ラベルをそのまま読む。別の発言者や言及先を混同しない。相手・言及欄は可能なら表示名そのものを記載し、呼称や一人称は発言要旨に残す。相手、言及、場所、作中時点、否定、推量、程度、冗談、口調、誰の認識かを保持。
各発言で、画面の文字と実際に聞こえた音声を別々に観察してから照合する。audioSummaryには実際に聞き取れた発話の意味だけを画面から補わず40文字以内の独自要旨で記録する。逐語の書き起こし・歌詞・推測は不可。音声がない・聞き取れない場合は空文字。音声と画面で否定や主体、内容が異なる場合は両者を混ぜず、paraphraseに画面の要旨、audioSummaryに音声の要旨を残す。audioCueは声だけから分かる間・強調・語尾・言い直し・笑い、画面との違い等を40文字以内で要約。台詞・歌詞は書かない。声のない選択肢や内心、判別不能は空文字。文字を音声の代わりに使わない。一致を確認できたときだけscreen_audio_agree、音声のみはaudio_only、相違はconflictとしてuncertaintyに相違点を短く記す。音声のみの発話も独立した時刻と要旨を残し、画面の話者と同一とは推定しない。
sceneには場所だけでなく、その時何の件を話し合っているのか・きっかけや共有している課題を、直前の描写で分かる範囲で具体的に記す。場所の表記が変わっても同じ議題・応答が続く場合は同じ会話として扱う。必殺技名・独自の造語・あだ名・固有の言い回し・座右の銘など、人物を思い出せる具体的な名称は、確認できた正確な表記のまま要旨に必ず残す。一般語（技の名前を叫ぶ等）だけに置き換えない。台詞全体の再現は不要。各発言の要旨には直前の何に対する返答か、論点、応答で変化した認識が明示された場合はその内容を具体化する。単に「反発する」「話題にする」だけで済ませず何に対してなぜそう答えたかを観察可能な範囲で残す。発言の順序と予測・現在・過去の区別、否定、条件を保持。別場面の内容は補わない。visualCueは実際に見える動作/表情のみ、toneは観測された言い方のみ。内心を捏造しない。不明な内容は空文字、根拠の不確かさをuncertaintyへ。
画面の文言・話者・音声が確認できなければunclear等を明示。発言があるのに要旨が欠けた場合はcoverage.missingDetailに明記。言い回しの詳細（丁寧語、愛称・皮肉、言い淀み、呼び方の揺れ）はtoneやuncertaintyに記録する。正確な語が聞き取れない・読めない部分はその理由・該当範囲をuncertainty/coverage.missingDetailで明示し、推測で補完しない。
発言ごとに、画面の台詞欄と名前欄を読み、音声と区別して確認する。toneには実際の自称・呼称（誰が誰をどう呼ぶか）、語尾、敬語の切替、言い直し、間、笑い等の観察を簡潔に残す。複数回の証拠なしに口癖と断定しない。
対象の最後まで全発言の要旨・口調・相手を記録した上で、対象開始から20秒ごと（最後の端数を含む）に最大1件、計3件まで離れた場面のphraseを選ぶ。各枠の最初の発言や名前だけで済ませず、関係性を理解するための核心（具体的な評価、対立の原因、問いへの返答、認識を修正する発言）を優先し、呼称だけや挨拶に偏らない。特に独自の造語、必殺技名、価値観が表れる短い印象的な言葉を優先。返答・考え直し・言い切る語尾など、相手や場面による違いを優先。該当なしでもよい。
phraseには画面で正確に読めた、単独で意味の通る短い一文を24文字以内で抜き出す（phraseScope=sentence）。長ければ冒頭を機械的に切らず、意味の通る連続した一節を語尾まで選ぶ（excerpt）。断片を連結しない。未抽出はnone。句読点・表記・語尾・伸ばし・ためらいもそのまま、引用符を足さない。phraseKindは自称self、呼びかけaddress、語尾ending、特徴語habit（造語・必殺技名など一回限りの特徴語も含む。口癖とは断定しない）、言い淀みhesitation、その他other。画面と音声が一致ならscreen_audio_agree、声のない台詞で表示だけ明瞭ならscreen_only。読めない、音声のみ、食い違い、話者不明ならphraseは空、phraseKindはnone、uncertaintyに理由と時刻。推測や要旨を原文にしない。引用対象に選ばなかった他の発言はphraseを空、phraseKindをnoneとし、要旨・口調を個別に残す。連続した台本は作らない。歌・歌詞・音楽は抽出しない。
phraseは絶対に創作しない。特定の呼称に偏らず、感情や価値観、相手による言い方の変化が伝わる箇所を選ぶ。再生時刻は指定の範囲内に限定し、境界をまたぐ発言は範囲内だけを記録。JSONのみ。{"再確認: 話者や文言が前回判定できなかった可能性に特に注目。" if recheck else ""}"""

class Gemini:
    def __init__(self, key, model=MODEL):
        self.key, self.model = key, model
    def analyze(self, video, w, recheck=False):
        req={"model":self.model,"store":False,"input":[
            {"type":"video","uri":video["url"],"processing":{"type":"static","start_offset":str(w["clipStartSec"])+"s",
              "end_offset":str(w["clipEndSec"])+"s","fps":3 if recheck else 2,"content_layers":["frames","audio"]}},
            {"type":"text","text":build_prompt(video,w,recheck)}],
            "response_format":{"type":"text","mime_type":"application/json","schema":STEP3_SCHEMA if w.get("step3Pilot") else SCHEMA}}
        result=request_json("https://generativelanguage.googleapis.com/v1beta/interactions",
             headers={"x-goog-api-key":self.key,"Content-Type":"application/json","Api-Revision":"2026-05-20"},data=req)
        if result.get("status")!="completed": raise ApiFailure("incomplete","model_incomplete")
        blocks=[b["text"] for step in result.get("steps",[]) if step.get("type")=="model_output"
                for b in step.get("content",[]) if b.get("type")=="text" and isinstance(b.get("text"),str)]
        if not blocks: raise ApiFailure("empty","model_no_output")
        try: return json.loads("".join(blocks))
        except ValueError: raise ApiFailure("json","model_invalid_json") from None

class GenerateContentGemini(Gemini):
    """Documented alternative API surface. No downloads or proxying."""
    transport="generateContent"
    def content(self, parts, schema=None):
        payload={"contents":[{"role":"user","parts":parts}],"generationConfig":{"maxOutputTokens":8192 if schema else 64}}
        if schema: payload["generationConfig"].update({"responseMimeType":"application/json","responseJsonSchema":schema})
        result=request_json("https://generativelanguage.googleapis.com/v1beta/models/"+self.model+":generateContent",
            headers={"x-goog-api-key":self.key,"Content-Type":"application/json"},data=payload)
        candidates=result.get("candidates",[])
        if not candidates or candidates[0].get("finishReason")!="STOP":raise ApiFailure("incomplete","model_incomplete")
        blocks=[p["text"] for p in candidates[0].get("content",{}).get("parts",[]) if isinstance(p.get("text"),str) and not p.get("thought")]
        if not blocks:raise ApiFailure("empty","model_no_output")
        return "".join(blocks)
    def probe(self):
        return self.content([{"text":"Reply with exactly OK."}]).strip()=="OK"
    def analyze(self,video,w,recheck=False):
        part={"fileData":{"fileUri":video["url"],"mimeType":"video/mp4"},"mediaProcessing":"STATIC",
              "videoMetadata":{"startOffset":str(w["clipStartSec"])+"s","endOffset":str(w["clipEndSec"])+"s",
                              "fps":3 if recheck else 2,"contentLayers":["FRAMES","AUDIO"]}}
        try:return json.loads(self.content([part,{"text":build_prompt(video,w,recheck)}],STEP3_SCHEMA if w.get("step3Pilot") else SCHEMA))
        except ValueError:raise ApiFailure("json","model_invalid_json") from None

def run_diagnostic(root,gemini,max_requests=5):
    """One deliberate alternate-transport check, then stop. Persist no raw API output."""
    p=root/"diagnostic.json"; ledger=root/"quota.json"; latest=root/"run-latest.json"
    prior=read(p,{})
    if prior:return prior
    report={"schemaVersion":1,"startedAt":now(),"model":gemini.model if gemini else FALLBACK_MODEL,
            "transport":"generateContent","textStatus":"not_run","videoStatus":"not_run"}
    if not gemini:
        report["reason"]="free_mode_or_key_missing";return report
    if not reserve(ledger,0,0,max_requests,MAX_DAY_SECONDS):
        report["reason"]="local_budget_reached";return report
    report["textStatus"]="started";write(p,report)
    try:
        if not gemini.probe():raise ApiFailure("unexpected","text_probe_unexpected")
        report["textStatus"]="passed"
    except ApiFailure as exc:
        report["textStatus"]="failed";report["textError"]=str(exc)
    write(p,report)
    if report["textStatus"]=="passed":
        inv=read(root/"inventory.json",{})
        v=next((v for v in inv.get("videos",[]) if v.get("videoId")==PILOT and v.get("availability")=="public" and v.get("durationSeconds")),None)
        if not v:report["videoStatus"]="missing_video_metadata"
        else:
            w=windows(v["durationSeconds"])[0]
            if not reserve(ledger,v["durationSeconds"],w["clipEndSec"],max_requests,MAX_DAY_SECONDS):
                report["videoStatus"]="local_budget_reached"
            else:
                report["videoStatus"]="started";write(p,report)
                target=root/"drafts"/(PILOT+".json");d=read(target,empty_draft(v));old=d["windows"].get("0",{})
                attempt={"at":now(),"quotaDate":day(),"model":gemini.model,"transport":"generateContent","fps":2}
                try:
                    result=validate_result(gemini.analyze(v,w),w)
                    attempt["status"]=result["status"]
                    report["videoStatus"]="passed"
                    report["evidenceCount"]=len(result["evidence"])
                    report["gapCount"]=len(result["gaps"])
                    merged={**w,**result} if not old.get("coverage") or len(result["gaps"])<len(old.get("gaps",[])) else dict(old)
                except ApiFailure as exc:
                    attempt["status"]="failed";attempt["reason"]=str(exc)
                    report["videoStatus"]="failed";report["videoError"]=str(exc)
                    merged=dict(old) if old.get("coverage") else {**w,"status":"failed","gaps":[{"startSec":w["startSec"],"endSec":w["endSec"],"reasons":[exc.reason]}]}
                merged["attempts"]=[*old.get("attempts",[]),attempt];merged["lastAttemptDay"]=day()
                d["windows"]["0"]=merged;d["model"]=gemini.model;draft_status(d);write(target,d)
                if report["videoStatus"]=="passed":
                    previous=read(latest,{})
                    previous["analysisStatus"]="diagnostic_window_saved";previous["model"]=gemini.model
                    previous["errors"]=[];updated=draft_summary(d)
                    previous["drafts"]=[x for x in previous.get("drafts",[]) if x.get("videoId")!=PILOT]+[updated]
                    previous["finishedAt"]=now();previous["quota"]=read(ledger,{});write(latest,previous)
    report["finishedAt"]=now();write(p,report)
    return report


def media_probe(gemini, part, question):
    """Minimal documented Interactions input, deliberately without offsets or schema."""
    result=request_json("https://generativelanguage.googleapis.com/v1beta/interactions",
        headers={"x-goog-api-key":gemini.key,"Content-Type":"application/json","Api-Revision":"2026-05-20"},
        data={"model":gemini.model,"store":False,"input":[{"type":"text","text":question},part]},timeout=90)
    if result.get("status")!="completed":raise ApiFailure("incomplete","model_incomplete")
    blocks=[b["text"] for step in result.get("steps",[]) if step.get("type")=="model_output"
            for b in step.get("content",[]) if b.get("type")=="text" and isinstance(b.get("text"),str)]
    return "".join(blocks).strip()

def create_probe_video():
    # Original silent red/blue frames; no copyrighted recordings or downloaded media.
    with tempfile.TemporaryDirectory() as d:
        p=Path(d)/"probe.mp4"
        subprocess.run(["ffmpeg","-nostdin","-loglevel","error","-f","lavfi","-i","color=c=red:s=160x90:r=10:d=2",
                        "-f","lavfi","-i","color=c=blue:s=160x90:r=10:d=2",
                        "-filter_complex","[0:v][1:v]concat=n=2:v=1:a=0[v]","-map","[v]","-c:v","libx264",
                        "-pix_fmt","yuv420p","-movflags","+faststart",str(p)],check=True,timeout=30)
        return base64.b64encode(p.read_bytes()).decode("ascii")

def run_media_diagnostic(root,gemini,*,max_requests=8):
    """One bounded test of inline video and simplest public-YouTube URL on a free Lite model."""
    path=root/"media-diagnostic.json";ledger=root/"quota.json"
    previous=read(path,{})
    if previous:return previous
    report={"schemaVersion":1,"startedAt":now(),"model":LITE_MODEL,"inlineStatus":"not_run","urlStatus":"not_run"}
    if not gemini:report["reason"]="free_mode_or_key_missing";return report
    if not reserve(ledger,0,4,max_requests,MAX_DAY_SECONDS):report["reason"]="local_budget_reached";return report
    report["inlineStatus"]="started";write(path,report)
    try:
        output=media_probe(gemini,{"type":"video","data":create_probe_video(),"mime_type":"video/mp4"},
                           "Observe the silent video. Reply only with the two colors in order, in English, separated by a space. Do not guess.")
        report["inlineStatus"]="passed" if re.sub(r"[^A-Z ]","",output.upper()).split()==["RED","BLUE"] else "response_unverified"
    except ApiFailure as e:report["inlineStatus"]="failed";report["inlineError"]=str(e)
    except (OSError,subprocess.SubprocessError):report["inlineStatus"]="failed";report["inlineError"]="synthetic_video_creation_failed"
    write(path,report)
    video=next((v for v in read(root/"inventory.json",{}).get("videos",[]) if v.get("videoId")==PILOT and v.get("availability")=="public" and v.get("durationSeconds")),None)
    if not video:report["urlStatus"]="missing_metadata"
    elif not reserve(ledger,video["durationSeconds"],video["durationSeconds"],max_requests,MAX_DAY_SECONDS):report["urlStatus"]="local_budget_reached"
    else:
        report["urlStatus"]="started";write(path,report)
        try:
            output=media_probe(gemini,{"type":"video","uri":video["url"]},
                               "Inspect the supplied video frames only, not any music or lyrics. Reply VISIBLE if you can actually see frames, or UNAVAILABLE if you cannot. No quotations or transcription.")
            report["urlStatus"]="response_accepted" if output.upper().strip(". !\n")=="VISIBLE" else "response_unverified"
        except ApiFailure as e:report["urlStatus"]="failed";report["urlError"]=str(e)
    report["finishedAt"]=now();write(path,report)
    return report


def clean_text(v,limit):
    if not isinstance(v,str): return ""
    return v.strip()[:limit]

def optional_note(value,limit):
    text=clean_text(value,limit)
    return "" if text.casefold().rstrip("。.") in ("なし","無し","特になし","特に無し","問題なし","該当なし","none","n/a","null","-") else text

def select_samples(candidates,start,existing=()):
    """Keep distinct, separated samples. Rank the entire slot before selecting."""
    def rank(e):
        return (e["phraseKind"]=="habit",e.get("phraseScope")=="sentence",e["phraseKind"]!="address",
                e["wordingBasis"]=="screen_audio_agree",len(e["phrase"]),e["startSec"])
    kept=list(existing)
    for e in sorted(candidates,key=rank,reverse=True):
        slot=(e["startSec"]-start)//20
        if slot<3 and all((x["startSec"]-start)//20!=slot and x["phrase"]!=e["phrase"]
                           and (x["endSec"]<e["startSec"] or e["endSec"]<x["startSec"]) for x in kept):
            kept.append(e)
        else:
            e.update(phrase="",phraseKind="none")
            e.pop("phraseScope",None)
    return kept

def supplement(prior,new,vid,protected):
    # A wording pass must not reorder old evidence IDs or rewrite summaries and citations.
    merged={**prior,"wordingVersion":3,"evidence":[dict(e) for e in prior["evidence"]]}
    fields=("startSec","endSec","speaker","speakerBasis","wordingBasis","speechKind","target")
    def identity(e):return tuple(e.get(k) for k in fields)
    clean=[e for e in new["evidence"] if e.get("phrase") and not e.get("reviewHold")]
    existing=[e for e in merged["evidence"] if e.get("phrase")]
    additions=[]
    start=prior["startSec"]
    for i,e in enumerate(merged["evidence"]):
        if e.get("reviewHold") or e.get("uncertainty") or f"draft:{vid}:{start}:{i}" in protected:continue
        matches=[x for x in clean if identity(x)==identity(e)]
        if len(matches)!=1:continue
        sample=matches[0]
        if e.get("phrase"):
            if (sample["phraseScope"]!="sentence" or e["phrase"]==sample["phrase"] or
                e["phrase"] not in sample["phrase"]):continue
        else:additions.append(e)
        for k in ("phrase","phraseKind","phraseScope"):e[k]=sample[k]
    select_samples(additions,start,existing)
    if any(e.get("phrase") for e in additions) and any(g["reasons"]==["wording_sample_missing"] for g in prior["gaps"]):
        merged["gaps"]=[g for g in merged["gaps"] if g["reasons"]!=["wording_sample_missing"]]
        if not merged["gaps"]:merged["status"]="model_reviewed"
    return merged

def validate_result(raw,w):
    """Strict ranges, bins, gaps and observation distinctions. Never human verified."""
    if not isinstance(raw,dict) or not isinstance(raw.get("coverage"),list) or not isinstance(raw.get("evidence"),list):
        raise ApiFailure("schema","model_invalid_shape")
    offset=w["clipStartSec"]
    a,b=w["startSec"],w["endSec"]
    expected=bins(w)
    coverage_by={}
    for c in raw["coverage"]:
        if not isinstance(c,dict) or type(c.get("startSec")) is not int or type(c.get("endSec")) is not int: continue
        k=(c["startSec"]+offset,c["endSec"]+offset)
        if k in coverage_by: coverage_by[k]=None
        else: coverage_by[k]=c
    evidence=[]; invalid=False
    for e in raw["evidence"]:
        if not isinstance(e,dict) or type(e.get("startSec")) is not int or type(e.get("endSec")) is not int:
            invalid=True; continue
        s,t=e["startSec"]+offset,e["endSec"]+offset
        if not a<=s<t<=b: invalid=True; continue
        out={k:clean_text(e.get(k),limit) for k,limit in {"speaker":50,"target":80,"mentioned":100,"scene":120,"location":60,"storyTime":60,"paraphrase":220,"visualCue":150,"tone":100,"uncertainty":150}.items()}
        for k in ("uncertainty","mentioned","target","tone"):
            out[k]=optional_note(out[k],150)
        # Never silently present a clipped observation as a complete record.
        if isinstance(e.get("paraphrase"),str) and len(e["paraphrase"].strip())>220:
            out["uncertainty"]=("発言要旨の文字数超過・再確認必要 / "+out["uncertainty"]).rstrip(" /")[:150]
        if not re.search(r"[ぁ-んァ-ヶ一-龥]",out["paraphrase"]):
            out["uncertainty"]=out["uncertainty"] or "language_unconfirmed"
        for field,enum in (("speakerBasis",EVIDENCE_SCHEMA["properties"]["speakerBasis"]["enum"]),
             ("wordingBasis",EVIDENCE_SCHEMA["properties"]["wordingBasis"]["enum"]),
             ("speechKind",EVIDENCE_SCHEMA["properties"]["speechKind"]["enum"])):
            out[field]=e.get(field) if e.get(field) in enum else enum[-1]
        if "speakerScreenLabel" in e or out["speakerBasis"]=="screen_label":
            raw_label=clean_text(e.get("speakerScreenLabel"),50)
            if raw_label:out["speakerScreenLabel"]=raw_label
            if out["speakerBasis"]=="screen_label" and (not raw_label or "".join(raw_label.split())!="".join(out["speaker"].split())):
                out["speakerBasis"]="unclear"
                out["uncertainty"]=out["uncertainty"] or "画面の名前欄と話者名の照合未完了"
        if not out["paraphrase"]: invalid=True; continue
        if out["speechKind"]!="action" and out["wordingBasis"] in ("screen_audio_agree","audio_only","conflict"):
            for field in ("audioSummary","audioCue"):
                audio=optional_note(e.get(field),60)
                if audio and audio!=out["paraphrase"]:
                    out[field]=audio
        p=e.get("phrase","")
        kind=e.get("phraseKind","none")
        out["phraseKind"]="none"
        if (isinstance(p,str) and 0<len(p)<=24 and p.strip()==p and not any(ord(c)<32 for c in p)
            and out["wordingBasis"] in ("screen_audio_agree","screen_only") and out["speechKind"]=="speech"
            and out["speakerBasis"]=="screen_label" and out["speaker"] not in ("","不明","話者不明")
            and not out["uncertainty"] and kind in EVIDENCE_SCHEMA["properties"]["phraseKind"]["enum"][:-1]):
            out["phrase"]=p
            out["phraseKind"]=kind
            out["phraseScope"]="sentence" if e.get("phraseScope")=="sentence" and not p.endswith(("、",",","，")) else "excerpt"
        else: out["phrase"]=""
        evidence.append({"startSec":s,"endSec":t,**out,"verification":"model_candidate"})
    evidence.sort(key=lambda e:(e["startSec"],e["endSec"]))
    coverage=[]; gaps=[]
    for s,t in expected:
        c=coverage_by.get((s,t)); reasons=[]
        if not c:
            c={}; reasons.append("coverage_missing_or_duplicate")
        frames=c.get("frames","unavailable"); audio=c.get("audio","unavailable"); dialogue=c.get("dialogue","uncertain")
        if frames!="readable": reasons.append("frames_unconfirmed")
        if audio!="clear": reasons.append("audio_unconfirmed")
        if dialogue not in ("present","none"): reasons.append("dialogue_uncertain")
        ev=[e for e in evidence if e["startSec"]<t and e["endSec"]>s]
        if dialogue=="present" and not ev: reasons.append("dialogue_without_evidence")
        if dialogue=="none" and any(e["speechKind"]!="action" for e in ev): reasons.append("dialogue_conflict")
        if any(e["speakerBasis"]!="screen_label" and e["speechKind"]!="action" for e in ev): reasons.append("speaker_unconfirmed")
        if any(e["wordingBasis"]!="screen_audio_agree" and e["speechKind"]!="action" for e in ev): reasons.append("wording_unconfirmed")
        if any(e["uncertainty"] for e in ev): reasons.append("model_uncertainty")
        note=optional_note(c.get("missingDetail",c.get("note")),180)
        if note: reasons.append("model_note")
        if invalid: reasons.append("invalid_evidence_range_or_shape")
        coverage.append({"startSec":s,"endSec":t,"frames":frames if frames in ("readable","unclear","unavailable") else "unavailable",
                         "audio":audio if audio in ("clear","unclear","unavailable") else "unavailable","dialogue":dialogue if dialogue in ("present","none","uncertain") else "uncertain","note":note})
        if reasons: gaps.append({"startSec":s,"endSec":t,"reasons":sorted(set(reasons))})
    candidates=[]
    for e in evidence:
        bins_seen=[c for c in coverage if c["startSec"]<e["endSec"] and c["endSec"]>e["startSec"]]
        audible=bool(bins_seen) and all(c["audio"]=="clear" and c["dialogue"]=="present" for c in bins_seen)
        visible=bool(bins_seen) and all(c["frames"]=="readable" for c in bins_seen)
        if not audible:
            e.pop("audioCue",None)
            e.pop("audioSummary",None)
        if ((e["wordingBasis"]=="screen_audio_agree" and not (visible and audible)) or
            (e["wordingBasis"]=="audio_only" and not audible) or
            (e["wordingBasis"]=="screen_only" and not visible)):
            e["wordingBasis"]="unclear"
            e["phrase"]=""; e["phraseKind"]="none"
        if not e["phrase"]: continue
        if not all(c["frames"]=="readable" and c["dialogue"]=="present" and not c["note"] and
                              (e["wordingBasis"]=="screen_only" or c["audio"]=="clear") for c in bins_seen):
            e["phrase"]=""; e["phraseKind"]="none"
        else: candidates.append(e)
    selected=select_samples(candidates,a)
    for e in evidence:
        if not e["phrase"]:e.pop("phraseScope",None)
    if not selected and any(e["speechKind"]=="speech" for e in evidence) and not gaps:
        gaps.append({"startSec":a,"endSec":b,"reasons":["wording_sample_missing"]})
    return {"coverage":coverage,"evidence":evidence,"gaps":gaps,"wordingVersion":3,"status":"needs_recheck" if gaps else "model_reviewed"}

def validate_step3(raw,w):
    """Pilot v2 emits absolute source time; do not apply the clip offset twice."""
    if w.get("step3Pilot"):
        if not isinstance(raw,dict) or raw.get("timeBasis")!="video_absolute":
            raise ApiFailure("schema","model_timestamp_basis_unconfirmed")
        # Keep the shared validator and its output schema unchanged.
        w={**w,"clipStartSec":0}
    out=validate_result(raw,w)
    offset=w["clipStartSec"]
    expected=bins(w)
    counts={}
    for c in raw["coverage"]:
        if isinstance(c,dict) and type(c.get("startSec")) is int and type(c.get("endSec")) is int:
            k=(c["startSec"]+offset,c["endSec"]+offset)
            counts[k]=c.get("dialogueStarts") if k not in counts else None
    starts=[]; seen=set(); prev=None; issues={}
    def flag(at,reason):
        for a,b in expected:
            if a<=at<b:issues.setdefault((a,b),set()).add(reason);break
    for e in raw["evidence"]:
        if not isinstance(e,dict) or type(e.get("startSec")) is not int or type(e.get("endSec")) is not int:continue
        a,b=e["startSec"]+offset,e["endSec"]+offset
        if not w["startSec"]<=a<b<=w["endSec"]:continue
        if prev is not None and a<prev:flag(a,"turn_order_wrong");flag(prev,"turn_order_wrong")
        prev=a
        key=(a,b,str(e.get("speaker")),str(e.get("paraphrase")))
        if key in seen:
            flag(a,"duplicate_turn")
        seen.add(key)
        if type(e.get("dialogueStart")) is not bool:
            flag(a,"turn_kind_unconfirmed")
        elif e["dialogueStart"]:
            starts.append(a)
        elif e.get("speechKind")!="action":
            flag(a,"turn_kind_conflict")
    kinds={}
    for e in raw["evidence"]:
        if isinstance(e,dict) and type(e.get("startSec")) is int and type(e.get("endSec")) is int:
            k=(e["startSec"]+offset,e["endSec"]+offset,str(e.get("speaker")), str(e.get("paraphrase")))
            if type(e.get("dialogueStart")) is bool:kinds[k]=e["dialogueStart"]
    for e in out["evidence"]:
        k=(e["startSec"],e["endSec"],e["speaker"],e["paraphrase"])
        if k in kinds:e["dialogueStart"]=kinds[k]
    metrics=[]
    for a,b in expected:
        declared=counts.get((a,b))
        actual=sum(a<=t<b for t in starts)
        if type(declared) is not int or declared<0:flag(a,"turn_count_unconfirmed")
        elif declared!=actual:flag(a,"turn_count_mismatch")
        metrics.append({"startSec":a,"endSec":b,"declaredStarts":declared if type(declared) is int and declared>=0 else None,"recordedStarts":actual})
    for (a,b),reasons in sorted(issues.items()):
        out["gaps"].append({"startSec":a,"endSec":b,"reasons":sorted(reasons)})
    out["turnCoverage"]=metrics
    if issues:out["status"]="needs_recheck"
    return out

def run_step3_pilot(root,gemini,*,max_requests=None,max_seconds=MAX_DAY_SECONDS,max_runtime=600,start_sec=0,end_sec=STEP3_END,window_sec=WINDOW):
    """One isolated five-window pilot, sharing the production ledger, never replacing drafts."""
    path=root/"step3-pilot.json"
    ledger_path=root/"quota.json"
    report={"parserVersion":STEP3_VERSION,"videoId":PILOT,"startSec":start_sec,"endSec":end_sec,
            "startedAt":now(),"status":"not_run","windows":{},"attempted":0}
    started=time.monotonic()
    quota_day=day()
    try:
        if not gemini:report["status"]="not_enabled_or_key_missing";return report
        report["model"]=gemini.model
        report["transport"]=getattr(gemini,"transport","interactions")
        draft=read(root/"drafts"/(PILOT+".json"),{})
        if draft.get("videoId")!=PILOT or draft.get("url")!="https://www.youtube.com/watch?v="+PILOT or draft.get("durationSeconds",0)<STEP3_END:
            report["status"]="source_unconfirmed";return report
        active=read(ledger_path,{})
        if active.get("quotaDate")==quota_day and active.get("providerDailyLimit"):
            report["status"]="provider_daily_limit";return report
        people=read(root/"characters.json",{}).get("characters",[])
        if not (0<=start_sec<end_sec<=STEP3_END and 10<=window_sec<=WINDOW and (end_sec-start_sec+window_sec-1)//window_sec<=5):
            report["status"]="invalid_range";return report
        for a in range(start_sec,end_sec,window_sec):
            b=min(a+window_sec,end_sec)
            w={"startSec":a,"endSec":b,"clipStartSec":max(0,a-OVERLAP),"clipEndSec":min(STEP3_END,b+OVERLAP)}
            if day()!=quota_day or time.monotonic()-started>=max_runtime:
                report["status"]="local_budget_reached";return report
            clip=w["clipEndSec"]-w["clipStartSec"]
            if not reserve(ledger_path,clip,clip,max_requests,max_seconds):
                report["status"]="local_budget_reached";return report
            report["attempted"]+=1
            try:
                extracted=validate_step3(gemini.analyze(draft,{**w,"step3Pilot":True}),w)
                check_speakers(extracted,people)
                report["windows"][str(w["startSec"])]={**w,**extracted}
                write(path,report)
            except ApiFailure as exc:
                report["status"]="stopped_on_error";report["error"]=str(exc)
                if str(exc)=="daily_quota (429)":
                    active=read(ledger_path,{});active["providerDailyLimit"]=True;write(ledger_path,active)
                    report["status"]="provider_daily_limit"
                return report
        report["status"]="ready_for_benchmark"
        return report
    finally:
        report["finishedAt"]=now()
        write(path,report)


STEP3_RECOVERY_DELAYS=(3600,7200,14400)
STEP3_RECOVERY_MAX_FAILURES=6
STEP3_RECOVERY_MAX_BATCHES=12

def step3_structural_gate(w,expected=3):
    """Only a conservative preflight for gathering candidates; never semantic approval."""
    evidence=[e for e in w.get("evidence",[]) if e.get("dialogueStart") is True]
    coverage=w.get("turnCoverage",[])
    critical={"turn_count_mismatch","turn_count_unconfirmed","turn_order_wrong",
              "duplicate_turn","turn_kind_unconfirmed","turn_kind_conflict",
              "unresolved_speaker","unknown_speaker","speaker_unconfirmed",
              "coverage_missing_or_duplicate","frames_unconfirmed","dialogue_uncertain",
              "dialogue_without_evidence","dialogue_conflict","invalid_evidence_range_or_shape"}
    reasons={r for g in w.get("gaps",[]) for r in g.get("reasons",[])}
    if expected is None:expected=len(evidence)
    return (len(evidence)==expected and bool(coverage)
            and sum(c.get("recordedStarts",0) for c in coverage)==expected
            and all(c.get("declaredStarts")==c.get("recordedStarts") for c in coverage)
            and not (critical & reasons)
            and all(e.get("speakerBasis")=="screen_label" and e.get("speakerScreenLabel")
                    and not e.get("reviewHold") for e in evidence))

def run_step3_recovery(root,request,make_client,*,clock=None,run_id=""):
    """Bounded scheduled recovery; metadata only in Git, evidence in workflow artifact.
    Independent collection preserves the pending probe and never promotes candidates.
    """
    clock=clock or (lambda:dt.datetime.now(dt.timezone.utc))
    t=clock()
    def stamp(v):return v.isoformat(timespec="seconds")
    def parse(v):return dt.datetime.fromisoformat(v.replace("Z","+00:00"))
    path=root/"step3-recovery-state.json"
    if request.get("mode")!="recovery":return {"handled":False,"status":"inactive"}
    if not isinstance(request.get("requestId"),str) or not request["requestId"]:
        raise ValueError("recovery request ID required")
    state=read(path,{})
    if state.get("requestId")!=request["requestId"]:
        first=parse(request["notBefore"])
        state={"schemaVersion":1,"requestId":request["requestId"],"status":"waiting",
               "stage":"probe","nextStartSec":20,"probeWindowSec":20,"probeParts":{},"nextAttemptAt":stamp(first),
               "expiresAt":stamp(first+dt.timedelta(hours=48)),
               "failures":0,"batches":0,"requests":0,"runs":[],
               "transport":"generateContent","alternateDisabled":False}
        write(path,state)
    terminal={"ready_for_benchmark","needs_semantic_review","exhausted","blocked"}
    if state["status"] in terminal:return {"handled":False,"status":state["status"]}
    if t>=parse(state["expiresAt"]) or state["batches"]>=STEP3_RECOVERY_MAX_BATCHES:
        state["status"]="exhausted";write(path,state)
        return {"handled":False,"status":state["status"]}
    # Rotate to unseen footage without resetting cooldown, quota, or the narrow probe.
    if (request.get("collectUnseenFirst") is True and state["stage"]=="probe"
        and not state.get("remainderCollected") and "pendingProbeSec" not in state
        and not any(r.get("stage")=="remainder" for r in state["runs"])):
        state["pendingProbeSec"]=state["nextStartSec"]
        state["stage"]="remainder"
        state["nextStartSec"]=120
        write(path,state)
    if t<parse(state["nextAttemptAt"]):
        last=state["runs"][-1] if state["runs"] else {}
        requested_version=request.get("resumeParserVersion")
        early=(requested_version==STEP3_VERSION and state["stage"]=="probe"
               and state.get("earlyProbeVersion")!=STEP3_VERSION
               and last.get("parserVersion")!=STEP3_VERSION
               and last.get("error","").endswith("(503)")
               and t>=parse(last["at"])+dt.timedelta(minutes=10))
        if not early:return {"handled":False,"status":"waiting"}
        state["earlyProbeVersion"]=STEP3_VERSION
        write(path,state)
    if state["failures"]>=STEP3_RECOVERY_MAX_FAILURES:
        state["status"]="exhausted";write(path,state)
        return {"handled":False,"status":state["status"]}
    probe=state["stage"]=="probe"
    start=state["nextStartSec"]
    end=40 if probe else STEP3_END
    width=state.get("probeWindowSec",20) if probe else 30
    # Reserve a batch slot before entering the API call; no retry storm even on interruption.
    state["batches"]+=1
    state["nextAttemptAt"]=stamp(t+dt.timedelta(hours=1))
    write(path,state)
    transport=state["transport"]
    result=run_step3_pilot(root,make_client(transport),start_sec=start,end_sec=end,window_sec=width)
    got=sorted(result.get("windows",{}).values(),key=lambda w:w["startSec"])
    state["requests"]+=result["attempted"]
    state["runs"].append({"runId":str(run_id),"at":stamp(t),"parserVersion":result.get("parserVersion",STEP3_VERSION),"transport":transport,
                          "stage":state["stage"],"requestedStartSec":start,
                          "completed":[[w["startSec"],w["endSec"]] for w in got],
                          "attempted":result["attempted"],"status":result["status"],
                          "error":result.get("error","")})
    # Resume only after contiguous saved windows, even within a split probe.
    for w in got:
        if w["startSec"]==state["nextStartSec"]:
            state["nextStartSec"]=w["endSec"]
            if probe:
                state["probeParts"][str(w["startSec"])]={"count":sum(e.get("dialogueStart") is True for e in w["evidence"]),
                                                       "valid":step3_structural_gate(w,None)}
    if result["status"]=="ready_for_benchmark":
        state["failures"]=0
        if probe:
            parts=state["probeParts"].values()
            gate=(state["nextStartSec"]==40 and bool(state["probeParts"])
                  and all(p["valid"] for p in parts) and sum(p["count"] for p in parts)==3)
            state["structuralProbePassed"]=gate
            if gate and state.get("remainderCollected"):
                state["status"]="ready_for_benchmark"
                state["nextStartSec"]=STEP3_END
            elif gate:
                state["stage"]="remainder";state["nextStartSec"]=120
                state["status"]="waiting"
                # Next scheduled run collects candidates, without asserting semantic accuracy.
                state["nextAttemptAt"]=stamp(t)
            elif width==20:
                # A structurally weak 20-second response is evidence for trying a narrower clip,
                # not for rerunning the same method or pretending success.
                state["probeWindowSec"]=10;state["probeParts"]={};state["nextStartSec"]=20
                state["status"]="waiting"
                state["nextAttemptAt"]=stamp(t+dt.timedelta(hours=1))
            else:
                state["status"]="needs_semantic_review"
        elif "pendingProbeSec" in state:
            state["remainderCollected"]=True
            state["stage"]="probe"
            state["nextStartSec"]=state.pop("pendingProbeSec")
            state["status"]="waiting"
            state["nextAttemptAt"]=stamp(t)
        else:
            state["status"]="ready_for_benchmark"
    elif result["status"] in ("provider_daily_limit","local_budget_reached"):
        state["status"]="waiting"
        state["nextAttemptAt"]=stamp(t+dt.timedelta(hours=6))
    elif result["status"]=="stopped_on_error":
        err=result.get("error","")
        state["failures"]+=1
        if err.endswith(("(401)","(403)")):
            state["status"]="blocked"
        elif err.endswith(("(400)","(404)")) and transport=="generateContent":
            state["alternateDisabled"]=True;state["transport"]="interactions";state["status"]="waiting"
        elif err.endswith(("(503)","(502)","(504)","(timeout)","(network)","(429)")):
            if not err.endswith("(429)") and not state["alternateDisabled"]:
                state["transport"]="interactions" if transport=="generateContent" else "generateContent"
            state["status"]="waiting"
        else:
            state["status"]="blocked"
        if state["failures"]>=STEP3_RECOVERY_MAX_FAILURES and state["status"]=="waiting":
            state["status"]="exhausted"
        if state["status"]=="waiting":
            wait=STEP3_RECOVERY_DELAYS[min(state["failures"]-1,len(STEP3_RECOVERY_DELAYS)-1)]
            state["nextAttemptAt"]=stamp(t+dt.timedelta(seconds=wait))
    else:
        state["status"]="blocked"
    state["updatedAt"]=stamp(clock())
    write(path,state)
    return {"handled":True,"status":state["status"],"attempted":result["attempted"],
            "stage":state["stage"],"nextStartSec":state["nextStartSec"]}


def apply_identity_corrections(extracted,video_id,rules):
    """Apply only user-indicated source-specific identity corrections; retain the uncertainty."""
    for rule in rules:
        if rule["videoId"]!=video_id:continue
        aliases=rule["replacements"]
        for e in extracted.get("evidence",[]):
            if not rule["startSec"]<=e["startSec"]<rule["endSec"]:continue
            raw={}
            for key in ("speaker","target","mentioned"):
                old=e.get(key,"")
                if old in aliases:
                    raw[key]=old;e[key]=aliases[old]
                elif key=="target" and old:
                    parts=re.split(r"[・、,]|と",old)
                    if len(parts)>1 and any(x in aliases for x in parts):
                        raw[key]=old;e[key]="・".join(aliases.get(x,x) for x in parts)
            if e["startSec"] in rule.get("selectionStarts",[]) and e.get("speechKind")=="action":
                for key in ("speaker","target","mentioned"):
                    if e.get(key):raw.setdefault(key,e[key]);e[key]=""
            if not raw:continue
            e["identityCorrection"]={"original":raw,"reason":rule["reason"],"status":"user_context_needs_recheck"}
            if "speaker" in raw:
                e["speakerBasis"]="unclear"
                if e.get("reviewHold")=="unresolved_speaker" and e.get("speaker"):
                    e.pop("reviewHold",None)
            # Preserve independent scene meaning, but remove the incorrect identifying words
            # from the paraphrase only when those names were actually changed in this row.
            for old in sorted(set(raw.values()) & aliases.keys(),key=len,reverse=True):
                if old not in ("りん","りんちゃん"):e["paraphrase"]=e["paraphrase"].replace(old,aliases[old])
            e["phrase"]="";e["phraseKind"]="none";e.pop("phraseScope",None)
            e["uncertainty"]=e.get("uncertainty") or "人物同定訂正・原映像再照合待ち"
            gap={"startSec":e["startSec"],"endSec":e["endSec"],"reasons":["identity_recheck"]}
            if gap not in extracted["gaps"]:extracted["gaps"].append(gap)
            extracted["status"]="needs_recheck"

def check_speakers(extracted,people):
    if not people: return
    known={"".join(x.split()) for c in people for x in [c["name"],*c.get("aliases",[])]}
    for e in extracted.get("evidence",[]):
        if e["speechKind"]!="speech":continue
        if "".join(e["speaker"].split()) in known and (e.get("speakerBasis")!="unclear" or e.get("identityCorrection")):continue
        # Keep ambiguous OCR, including possible unregistered characters, for later review.
        e["reviewHold"]="unresolved_speaker"
        extracted["status"]="needs_recheck"
        gap={"startSec":e["startSec"],"endSec":e["endSec"],"reasons":["unresolved_speaker"]}
        if gap not in extracted["gaps"]: extracted["gaps"].append(gap)

def prefer_retry(prior,new,people=()):
    if not prior.get("coverage"):return True
    # Preserve prior evidence when a retry is empty, less complete, or loses an excerpt.
    before=prior.get("evidence",[])
    after=new.get("evidence",[])
    if before and not after:return False
    def same(a,b):
        if a==b:return True
        return bool(a and b and any(a in [p["name"],*p.get("aliases",[])] and b in [p["name"],*p.get("aliases",[])] for p in people))
    for e in before:
        if e.get("identityCorrection") and not any(same(x.get("speaker"),e.get("speaker")) and (not e.get("target") or same(x.get("target"),e.get("target"))) and x["startSec"]<e["endSec"] and x["endSec"]>e["startSec"] and (x.get("identityCorrection") or (x.get("speakerBasis")=="screen_label" and x.get("speakerScreenLabel"))) for x in after):
            return False
    def samples(events):return sum(bool(e.get("phrase")) and not e.get("reviewHold") for e in events)
    if samples(after)<samples(before):return False
    if any(e.get("audioCue") or e.get("audioSummary") for e in before) and not any(e.get("audioCue") or e.get("audioSummary") for e in after):
        return False
    def issues(w):
        return sum(len([r for r in g["reasons"] if r!="wording_sample_missing"]) for g in w.get("gaps",[]))
    def quality(w):
        evidence=w.get("evidence",[])
        return (issues(w),-len(evidence),-samples(evidence),
                -sum(bool(e.get("audioCue") or e.get("audioSummary")) for e in evidence))
    return quality(new)<quality(prior)

def draft_summary(d):
    # Keep only structured participant references for the people index; do not infer relationships.
    refs=[]
    for w in d.get("windows",{}).values():
        for e in w.get("evidence",[]):
            if e.get("reviewHold"):continue
            refs.append({"startSec":e["startSec"],"speaker":e.get("speaker",""),"target":e.get("target",""),"mentioned":e.get("mentioned","")})
    return {k:d.get(k) for k in ("videoId","title","category","durationSeconds","processedSeconds","status","updatedAt")}|{"gapCount":len(d.get("gaps",[])),"participantRefs":refs}

def draft_status(draft):
    intervals=windows(draft["durationSeconds"])
    seen=draft["windows"]
    missing=[{"startSec":w["startSec"],"endSec":w["endSec"],"reasons":["not_processed"]} for w in intervals if str(w["startSec"]) not in seen or not seen[str(w["startSec"])].get("coverage")]
    gaps=[g for g in missing if not seen.get(str(g["startSec"]),{}).get("gaps")]+[g for w in seen.values() for g in w.get("gaps",[])]
    draft["gaps"]=sorted(gaps,key=lambda g:g["startSec"])
    draft["status"]="partial" if missing or gaps else "model_reviewed_needs_human_review"
    draft["processedSeconds"]=sum(w["endSec"]-w["startSec"] for w in intervals if seen.get(str(w["startSec"]),{}).get("coverage"))

def empty_draft(v):
    return {"schemaVersion":1,"videoId":v["videoId"],"title":v["title"],"durationSeconds":v["durationSeconds"],
            "category":v["category"],"url":v["url"],"model":MODEL,"parserVersion":VERSION,"windows":{},"status":"partial"}

def reserve(path,video_seconds,clip_seconds,max_requests,max_seconds):
    ledger=read(path,{})
    if ledger.get("quotaDate")!=day(): ledger={"quotaDate":day(),"requests":0,"reservedVideoSeconds":0,"requestedClipSeconds":0}
    if (max_requests is not None and ledger["requests"]>=max_requests) or ledger["reservedVideoSeconds"]+video_seconds>min(max_seconds,MAX_DAY_SECONDS): return False
    ledger["requests"]+=1; ledger["reservedVideoSeconds"]+=video_seconds; ledger["requestedClipSeconds"]+=clip_seconds
    write(path,ledger); return True

def is_temporary_attempt(attempt):
    return attempt.get("status")=="failed" and any(attempt.get("reason", "").endswith(f"({code})") for code in (429,502,503,504,"network","timeout"))

def run(root, youtube, gemini, *, max_requests=None, max_seconds=MAX_DAY_SECONDS, smoke=False, max_runtime=None, refresh=True):
    started=time.monotonic()
    quota_day=day()
    inv_path=root/"inventory.json"; latest_path=root/"run-latest.json"; ledger_path=root/"quota.json"
    old=read(inv_path,{"schemaVersion":1,"videos":[]})
    report={"schemaVersion":1,"startedAt":now(),"parserVersion":VERSION,"model":MODEL,
            "inventoryStatus":"not_run","analysisStatus":"not_run","attempted":0,"saved":0,"errors":[]}
    if gemini: report["model"]=gemini.model
    try:
        if not refresh and old.get("scan",{}).get("status")=="complete" and old["scan"].get("quotaDate")==quota_day and (not youtube or "mainStorySources" in old["scan"]):
            inv=old; report["inventoryStatus"]="complete"; report["videoCount"]=len(inv["videos"])
        elif youtube:
            inv=inventory_scan(youtube,old)
            inv["scan"]["quotaDate"]=quota_day
            write(inv_path,inv); report["inventoryStatus"]=inv["scan"]["status"]; report["videoCount"]=len(inv["videos"])
        else:
            inv=old; report["inventoryStatus"]="missing_youtube_key"
        # Apply source-scoped corrections to saved observations before queue selection.
        rules=read(root/"identity-corrections.json",{}).get("rules",[])
        for p in sorted((root/"drafts").glob("*.json")):
            d=read(p,{})
            if not any(r["videoId"]==d.get("videoId") for r in rules):continue
            before=json.dumps(d,sort_keys=True,ensure_ascii=False)
            for w in d.get("windows",{}).values():
                if "evidence" in w and "gaps" in w:apply_identity_corrections(w,d["videoId"],rules)
            if json.dumps(d,sort_keys=True,ensure_ascii=False)!=before:
                draft_status(d);write(p,d)
        if not gemini:
            report["analysisStatus"]="not_enabled_or_key_missing"; return report
        if report["inventoryStatus"]!="complete":
            report["analysisStatus"]="inventory_not_complete"; return report
        rows=[v for v in inv["videos"] if commu_candidate(v)]
        report["eligibleVideoCount"]=len(rows)
        report["excludedVideoCount"]=len(inv["videos"])-len(rows)
        if smoke: rows=[v for v in rows if v["videoId"]==PILOT]
        active_main=main_gate(root,rows) if not smoke else ""
        report["mainStoryActive"]=active_main
        rows.sort(key=lambda v:progress_key(root,v))
        tasks=[]; deferred=[]; upgrades=[]; recoveries=[]
        knowledge=read(root/"knowledge-notes.json",{})
        protected={ref["id"] for n in knowledge.get("entries",[])+knowledge.get("episodeEntries",[]) for ref in n["evidenceRefs"]}
        for v in rows:
            if not smoke and v["category"]=="hatsuboshi" and active_main!="" and v["videoId"]!=active_main:
                deferred.append({"videoId":v["videoId"],"reason":"earlier_main_story_pending"});continue
            p=root/"drafts"/(v["videoId"]+".json")
            d=read(p,empty_draft(v))
            if d["durationSeconds"]!=v["durationSeconds"]:
                deferred.append({"videoId":v["videoId"],"reason":"duration_changed_needs_review"}); continue
            for w in windows(v["durationSeconds"]):
                prior=d["windows"].get(str(w["startSec"]),{})
                attempts=prior.get("attempts",[])
                last=attempts[-1] if attempts else {}
                transient=last.get("status")=="failed" and any(last.get("reason","").endswith(f"({code})") for code in (502,503,504))
                # Only one explicitly requested smoke retry on a provider 5xx on the same day.
                fallback_smoke=(smoke and gemini.model==FALLBACK_MODEL and len(attempts)==2 and
                                all(x.get("status")=="failed" and x.get("reason","").endswith("(503)") and x.get("model")==MODEL for x in attempts))
                retry_smoke=(smoke and transient and len(attempts)==1) or fallback_smoke
                if (not smoke and prior.get("coverage") and prior.get("wordingVersion",0)<3
                    and any(e.get("speechKind")=="speech" for e in prior.get("evidence",[]))
                    and not any(a.get("parserVersion")==VERSION and
                                (not is_temporary_attempt(a) or a.get("quotaDate")==quota_day) for a in attempts)):
                    upgrades.append((True,v,p,w))
                    continue
                if not smoke and any(e.get("identityCorrection") for e in prior.get("evidence",[])) and not any(a.get("parserVersion")==VERSION for a in attempts):
                    recoveries.append((True,v,p,w))
                    continue
                if prior.get("status")=="model_reviewed": continue
                # Provider outages/rate limits are not failures of the source material.
                # Keep these windows eligible on another quota day, even after many 5xxs.
                if sum(not is_temporary_attempt(a) for a in attempts)>=MAX_ATTEMPTS:
                    deferred.append({"videoId":v["videoId"],"startSec":w["startSec"],"reason":"recheck_limit_needs_review"}); continue
                # A failed first pass has no observations. Retry it on the next
                # run, not after the entire inventory. Leave throttling to the quota gates.
                recover=(not smoke and not prior.get("coverage") and is_temporary_attempt(last)
                         and not last.get("reason","").endswith("(429)"))
                if prior.get("lastAttemptDay")==quota_day and not retry_smoke:
                    if not recover or sum(a.get("quotaDate")==quota_day and a.get("parserVersion")==VERSION for a in attempts)>=2:
                        continue
                if recover:
                    recoveries.append((True,v,p,w))
                    continue
                tasks.append((bool(attempts) and not retry_smoke,v,p,w))
        backfill={(v["videoId"],w["startSec"]) for _,v,_,w in upgrades}
        if not smoke:
            # Start with the less visible middle and closing scenes, rotating among videos.
            upgrades.sort(key=lambda t:abs(t[3]["startSec"]/t[1]["durationSeconds"]-0.67))
            tasks=fair_order(tasks,min(max_requests or 6,6))
            # Fill provider holes from the first slot; leave room for ordinary
            # work so a persistently failing source cannot block every batch.
            recoveries.sort(key=lambda t:read(t[2],{})["windows"][str(t[3]["startSec"])] .get("attempts",[{}])[-1].get("at",""))
            tasks=interleave(tasks,recoveries,4,first=0)
            tasks=interleave(tasks,upgrades,12,first=1 if tasks else 0)
            report["recoveryWindows"]=len(recoveries)
        report["queuedWindows"]=len(tasks); report["deferred"]=deferred
        if smoke: tasks=tasks[:1]
        report["analysisStatus"]="no_pending_windows" if not tasks else "running"
        failures=0
        throttles=0
        active=read(ledger_path,{})
        if active.get("quotaDate")==quota_day and active.get("providerDailyLimit"):
            report["analysisStatus"]="provider_daily_limit";return report
        people=read(root/"characters.json",{}).get("characters",[])
        identity_rules=read(root/"identity-corrections.json",{}).get("rules",[])
        touched=set()
        for retry,v,p,w in tasks:
            if day()!=quota_day or (max_runtime is not None and time.monotonic()-started>=max_runtime):
                report["analysisStatus"]="resume_next_run";break
            # Count requested intervals, including overlap and retries. Provider limits take precedence.
            clip=w["clipEndSec"]-w["clipStartSec"]
            if not reserve(ledger_path,clip,clip,max_requests,max_seconds):
                ledger=read(ledger_path,{})
                if max_requests is not None and ledger.get("requests",0)>=max_requests:
                    report["analysisStatus"]="local_budget_reached"; break
                report["analysisStatus"]="local_budget_reached"
                continue
            d=read(p,empty_draft(v)); key=str(w["startSec"]); prior=d["windows"].get(key,{})
            report["attempted"]+=1
            attempt={"at":now(),"quotaDate":day(),"parserVersion":VERSION,"model":gemini.model,"transport":getattr(gemini,"transport","interactions"),"fps":3 if retry else 2}
            try:
                request=w
                if (v["videoId"],w["startSec"]) in backfill:
                    off=w["clipStartSec"]
                    request={**w,"sampleTimes":[(e["startSec"]-off,e["endSec"]-off) for e in prior["evidence"]
                                                 if e.get("speechKind")=="speech" and not e.get("reviewHold")]}
                extracted=validate_result(gemini.analyze(v,request,retry),w)
                apply_identity_corrections(extracted,v["videoId"],identity_rules)
                check_speakers(extracted,people)
                attempt["status"]=extracted["status"]
                # Do not replace a prior observation with a worse retry; retain attempt summaries.
                upgrade=(v["videoId"],w["startSec"]) in backfill
                if upgrade:
                    extracted=supplement(prior,extracted,v["videoId"],protected)
                    improved=extracted["evidence"]!=prior["evidence"]
                else:improved=prefer_retry(prior,extracted,people)
                if not improved:
                    attempt["status"]="retry_not_improved"
                    merged=dict(prior)
                    merged["wordingVersion"]=3
                    if not upgrade and prior.get("status")=="model_reviewed" and not any(e.get("phrase") for e in prior.get("evidence",[])):
                        merged["gaps"]=extracted["gaps"] or [{"startSec":w["startSec"],"endSec":w["endSec"],"reasons":["wording_sample_missing"]}]
                        merged["status"]="needs_recheck"
                else:
                    merged={**w,**extracted}
                    report["saved"]+=1
                    touched.add(v["videoId"])
                    report["updatedVideos"]=len(touched)
                    report["wordingSamples"]=report.get("wordingSamples",0)+sum(bool(e.get("phrase")) and not e.get("reviewHold") for e in merged["evidence"])
            except ApiFailure as exc:
                attempt["status"]="failed"; attempt["reason"]=str(exc)
                merged=dict(prior) if prior.get("coverage") else {**w,"status":"failed","gaps":[{"startSec":w["startSec"],"endSec":w["endSec"],"reasons":[exc.reason]}]}
                report["errors"].append({"videoId":v["videoId"],"startSec":w["startSec"],"reason":str(exc)})
            merged["attempts"]=[*prior.get("attempts",[]),attempt]; merged["lastAttemptDay"]=day()
            if attempt["status"]=="failed" and prior.get("status")=="model_reviewed" and (v["videoId"],w["startSec"]) not in backfill:
                merged["status"]="needs_recheck"
                merged["gaps"]=[{"startSec":w["startSec"],"endSec":w["endSec"],"reasons":["wording_sample_missing"]}]
            d["updatedAt"]=now()
            d["parserVersion"]=VERSION
            d["windows"][key]=merged; d["model"]=gemini.model; draft_status(d); write(p,d)
            if attempt["status"]=="failed":
                failures+=1
                if attempt["reason"]=="daily_quota (429)":
                    ledger=read(ledger_path,{})
                    ledger["providerDailyLimit"]=True
                    write(ledger_path,ledger)
                    report["analysisStatus"]="provider_daily_limit";break
                if not smoke and max_runtime and attempt["reason"].endswith("(429)") and throttles<2 and time.monotonic()-started+70<max_runtime:
                    throttles+=1
                    time.sleep(65)
                    continue
                if not smoke and failures<3 and not attempt["reason"].endswith(("(400)","(401)","(403)","(404)","(429)")):
                    if max_runtime is not None:time.sleep(5*failures)
                    continue
                report["analysisStatus"]="stopped_on_error"; break
            failures=0
            throttles=0
        if report["analysisStatus"]=="running": report["analysisStatus"]="batch_finished"
        return report
    finally:
        report["finishedAt"]=now()
        report["quota"]=read(ledger_path,{})
        report["drafts"]=[]
        for p in sorted((root/"drafts").glob("*.json")):
            d=read(p,{})
            report["drafts"].append(draft_summary(d))
        write(latest_path,report)

def choose_model(root):
    previous=read(root/"run-latest.json",{})
    if previous.get("model")==FALLBACK_MODEL:
        return FALLBACK_MODEL
    if previous.get("quota",{}).get("requests",0)>=2 and any(e.get("reason","").endswith("(503)") for e in previous.get("errors",[])):
        return FALLBACK_MODEL
    return MODEL

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--root",type=Path,default=ROOT)
    parser.add_argument("--media-diagnostic",action="store_true",help="one separate inline vs plain YouTube probe")
    parser.add_argument("--diagnostic",action="store_true",help="one alternate-transport diagnostic")
    parser.add_argument("--step3-recovery",type=Path,help="scheduled isolated STEP3 recovery request JSON")
    parser.add_argument("--step3-start",type=int,default=0,help="resume or isolate a STEP3 time range")
    parser.add_argument("--step3-end",type=int,default=STEP3_END)
    parser.add_argument("--step3-window",type=int,default=WINDOW)
    parser.add_argument("--step3-pilot",action="store_true",help="isolated first-episode turn extraction; no production draft writes")
    parser.add_argument("--smoke",action="store_true",help="one window of pilot, not complete analysis")
    parser.add_argument("--max-requests",type=int)
    parser.add_argument("--max-runtime",type=int,default=2100)
    parser.add_argument("--reuse-inventory",action="store_true")
    parser.add_argument("--inventory-only",action="store_true",help="Collect source metadata without any video analysis API")
    parser.add_argument("--max-seconds",type=int,default=MAX_DAY_SECONDS)
    args=parser.parse_args()
    if (args.max_requests is not None and args.max_requests<1) or args.max_runtime<1 or not 1<=args.max_seconds<=MAX_DAY_SECONDS: parser.error("invalid local budget")
    yt=os.environ.get("YOUTUBE_API_KEY"); key=os.environ.get("GEMINI_API_KEY")
    # This is an operator attestation, not an API-side billing check.
    free=os.environ.get("COMMU_FREE_TIER_CONFIRMED","").lower()=="true"
    if args.media_diagnostic:
        result=run_media_diagnostic(args.root,Gemini(key,LITE_MODEL) if key and free else None,max_requests=args.max_requests or 8)
        print(json.dumps(result,ensure_ascii=False))
        return 0 if result.get("urlStatus")=="response_accepted" else 1
    if args.diagnostic:
        result=run_diagnostic(args.root,GenerateContentGemini(key,FALLBACK_MODEL) if key and free else None)
        print(json.dumps(result,ensure_ascii=False))
        return 0 if result.get("videoStatus")=="passed" else 1
    diag=read(args.root/"diagnostic.json",{})
    Transport=GenerateContentGemini if diag.get("videoStatus")=="passed" else Gemini
    media=read(args.root/"media-diagnostic.json",{})
    model=LITE_MODEL if media.get("urlStatus")=="response_accepted" else choose_model(args.root)
    if model==LITE_MODEL:Transport=Gemini
    if args.step3_recovery:
        def make_client(transport):
            if not key or not free:return None
            cls=GenerateContentGemini if transport=="generateContent" else Gemini
            return cls(key,LITE_MODEL)
        result=run_step3_recovery(args.root,read(args.step3_recovery,{}),make_client,
                                  run_id=os.environ.get("GITHUB_RUN_ID",""))
        print(json.dumps(result,ensure_ascii=False))
        return 0
    if args.step3_pilot:
        report=run_step3_pilot(args.root,Transport(key,model) if key and free else None,
                               max_requests=args.max_requests,max_seconds=args.max_seconds,max_runtime=min(args.max_runtime,600),start_sec=args.step3_start,end_sec=args.step3_end,window_sec=args.step3_window)
        print(json.dumps({k:report[k] for k in ("status","attempted")},ensure_ascii=False))
        return 0 if report["status"]=="ready_for_benchmark" else 1
    report=run(args.root,YouTube(yt) if yt else None,Transport(key,model) if key and free and not args.inventory_only else None,
               max_requests=args.max_requests,max_seconds=args.max_seconds,smoke=args.smoke,max_runtime=args.max_runtime,refresh=not args.reuse_inventory)
    print(json.dumps({k:report[k] for k in ("inventoryStatus","analysisStatus","attempted","saved","errors")},ensure_ascii=False))
    if args.inventory_only:return 0 if report["inventoryStatus"] in ("complete","missing_youtube_key") else 1
    return 0 if report["inventoryStatus"]=="complete" and report["analysisStatus"] not in ("stopped_on_error","not_enabled_or_key_missing") else 1

if __name__=="__main__": sys.exit(main())
