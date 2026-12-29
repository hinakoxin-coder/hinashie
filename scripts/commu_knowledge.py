#!/usr/bin/env python3
"""Publish a deterministic source index; no API calls or generated facts."""
import hashlib
import json
import re
import unicodedata
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]/"fukuoka-trip-deploy"/"commu"
TOPICS={
 "address":("呼称・自称",r"お姉ちゃん|おねえちゃん|お兄ちゃん|呼び|呼称|自称|一人称|あだ名|愛称|先輩|後輩"),
 "relationship":("関係性",r"友人|友達|交友|仲間|信頼|ライバル|相談|姉妹|兄弟|関係"),
 "family":("家族・過去",r"家族|姉妹|兄弟|お姉ちゃん|おねえちゃん|母|父|幼少|過去|実家"),
 "values":("価値観",r"価値観|理想|目標|主体性|努力|大切|こだわり|信念"),
 "preferences":("趣味・好み",r"好み|趣味|好き|苦手|得意|昼寝|寝具|食べ|お気に入り"),
 "speech":("話し方・口癖",r"口癖|口調|話し方|呼称|自称|一人称")
}
def read(path,default):
 try:return json.loads(path.read_text(encoding="utf-8"))
 except FileNotFoundError:return default
def norm(s):return "".join(unicodedata.normalize("NFKC",str(s or "")).split()).casefold()
def generate(root=ROOT):
 people=read(root/"characters.json",{})["characters"]
 names={}
 for p in people:
  for alias in [p["name"],*p.get("aliases",[])]:
   names.setdefault(norm(alias),set()).add(p["id"])
 def exact(s):
  found=names.get(norm(s),set())
  return next(iter(found)) if len(found)==1 else None
 def targets(s,corrected=False):
  one=exact(s)
  if one:return [one]
  if corrected:
   parts=re.split(r"[・、,]|と",str(s or "")); ids=[exact(x) for x in parts]
   if len(ids)>1 and all(ids):return list(dict.fromkeys(ids))
  return []
 def mentions(s):
  # Full canonical names can be detected in a longer mention field; only unique exact aliases otherwise.
  normalized=norm(s)
  match=exact(s)
  return sorted({p["id"] for p in people if len(norm(p["name"]))>=4 and norm(p["name"]) in normalized}|({match} if match else set()))
 def row(base):
  data={k:v for k,v in base.items() if k!="fingerprint"}
  text=" ".join(str(data.get(k,"")) for k in ("text","scene","phrase","tone","audioCue","audioSummary","tags","speakerName","targetName","mentionedName"))
  data["topics"]=[k for k,(_,rule) in TOPICS.items() if re.search(rule,text)]
  if data.get("phraseKind") in ("self","address") and "address" not in data["topics"]:data["topics"].append("address")
  if (data.get("phrase") or data.get("tone")) and "speech" not in data["topics"]:data["topics"].append("speech")
  data["fingerprint"]=hashlib.sha256(json.dumps(data,sort_keys=True,ensure_ascii=False).encode()).hexdigest()[:16]
  return data
 catalog=read(root/"catalog.json",{});rows=[];otherKinds={}
 inventory={v["videoId"]:v for v in read(root/"inventory.json",{}).get("videos",[])}
 for ep in catalog.get("episodes",[]):
  d=read(root/ep["file"],{})
  for e in d.get("evidence",[]):
   rows.append(row({"id":"episode:"+ep["id"]+":"+e["id"],"episodeId":ep["id"],"anchor":"evidence-"+e["id"],"videoId":ep["sourceVideoId"],"title":ep["title"],"category":ep["category"],"publishedDate":ep.get("publishedDate"),"startSec":e["startSec"],"endSec":e["endSec"],"speakerId":e.get("speakerId"),"targetIds":e.get("targetIds",[]),"mentionedIds":e.get("mentionedIds",[]),"text":e["paraphrase"],"scene":e.get("scene"),"storyTime":e.get("storyTime"),"location":e.get("location"),"verification":e["verification"],"tags":e.get("tags",[])}))
 for p in sorted((root/"drafts").glob("*.json")):
  d=read(p,{});vid=d["videoId"]
  for k,w in d.get("windows",{}).items():
   for i,e in enumerate(w.get("evidence",[])):
    if e.get("reviewHold"):continue
    # Secondary display index, independent of the original observation fingerprints.
    if e.get("speechKind")!="speech":otherKinds[f"draft:{vid}:{k}:{i}"]=e.get("speechKind") or "unknown"
    ambiguous="high" if e.get("uncertainty") or e.get("wordingBasis") in ("unclear","conflict") or e.get("speakerBasis")=="unclear" or any(g["startSec"]<e["endSec"] and g["endSec"]>e["startSec"] for g in w.get("gaps",[])) else "low" if e.get("wordingBasis")=="screen_audio_agree" and e.get("speakerBasis")=="screen_label" else "medium"
    rows.append(row({"id":f"draft:{vid}:{k}:{i}","videoId":vid,"title":d["title"],"category":d.get("category"),"publishedDate":inventory.get(vid,{}).get("publishedAt","")[:10],"startSec":e["startSec"],"endSec":e["endSec"],"speakerId":exact(e.get("speaker")),"targetIds":targets(e.get("target"),bool(e.get("identityCorrection"))),"mentionedIds":mentions(e.get("mentioned")),"speakerName":e.get("speaker"),"targetName":e.get("target"),"mentionedName":e.get("mentioned"),"text":e["paraphrase"],"scene":e.get("scene"),"storyTime":e.get("storyTime"),"location":e.get("location"),"phrase":e.get("phrase"),"phraseKind":e.get("phraseKind"),"wordingBasis":e.get("wordingBasis"),"speakerBasis":e.get("speakerBasis"),"tone":e.get("tone"),**{k:e[k] for k in ("audioCue","audioSummary","phraseScope","identityCorrection","speakerScreenLabel") if e.get(k)},"verification":"candidate","ambiguity":ambiguous,"tags":[]}))
 return {"schemaVersion":1,"otherKinds":otherKinds,"topics":[{"id":k,"label":v[0]} for k,v in TOPICS.items()],"rows":rows}
def publish_batches(index,root=ROOT):
 # Per-video deterministic fingerprint index: ChatGPT reads only changed sources.
 notes=read(root/"knowledge-notes.json",{})
 checkpoint=notes.get("processedSources",{})
 inventory={v["videoId"]:v for v in read(root/"inventory.json",{}).get("videos",[])}
 releases=read(root/"release-dates.json",{}).get("videos",{})
 grouped={}
 for row in index["rows"]:grouped.setdefault(row["videoId"],[]).append(row)
 batches=root/"knowledge-batches";batches.mkdir(exist_ok=True)
 manifest=[]
 for vid,rows in sorted(grouped.items()):
  if not re.fullmatch(r"[A-Za-z0-9_-]{11}",vid):continue
  rows.sort(key=lambda r:(r["startSec"],r["endSec"],r["id"]))
  digest=hashlib.sha256(json.dumps([(r["id"],r["fingerprint"]) for r in rows],separators=(",",":")).encode()).hexdigest()
  meta=releases.get(vid,{})
  manifest.append({"videoId":vid,"title":rows[0]["title"],"category":rows[0]["category"],"publishedDate":rows[0].get("publishedDate"),"releaseDate":meta.get("releaseDate"),"releaseSource":meta.get("sourceUrl"),"step":meta.get("step"),"durationSeconds":inventory.get(vid,{}).get("durationSeconds"),"evidenceCount":len(rows),"lastObservationSec":max(r["endSec"] for r in rows),"digest":digest,"reviewedDigest":checkpoint.get(vid),"path":"knowledge-batches/"+vid+".json","rowsStartLine":5})
  # One evidence per line; connector readers can page without reading the full source.
  header='{"videoId":'+json.dumps(vid)+',\n"digest":'+json.dumps(digest)+',\n"rows":\n[\n'
  lines=',\n'.join(json.dumps(r,ensure_ascii=False,separators=(",",":")) for r in rows)
  (batches/(vid+".json")).write_text(header+lines+'\n]}\n',encoding='utf-8')
 for path in batches.glob("*.json"):
  if path.stem not in grouped:path.unlink()
 (root/"knowledge-manifest.json").write_text(json.dumps({"schemaVersion":1,"videos":manifest},ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
if __name__=="__main__":
 index=generate()
 (ROOT/"knowledge-index.json").write_text(json.dumps(index,ensure_ascii=False,separators=(",",":"))+"\n",encoding="utf-8")
 publish_batches(index)
