"""Register screen OCR without a language model or dialogue summarization."""
import hashlib
import math
import re
from commu_ingest import source_metadata, get_people
from commu_pipeline import write
from commu_import_ocr import norm
from commu_ocr_quality import rejected_candidate, resolve_speaker


def publish_scan(root, vid, scan, digest, recording=None):
    catalog, meta, ep = source_metadata(root, vid)
    known = get_people(root)
    duration = recording["durationSeconds"] if recording else ep["source"]["durationSeconds"]
    source_parts = ep["source"].get("sourceParts") or meta.get("sourceParts") or []
    if recording:
        parts = [{**recording, "startSec": 0, "endSec": duration}]
    elif source_parts:
        parts = []
        for p in sorted(source_parts, key=lambda p:p["startSec"]):
            n, a, b = p["number"], p["startSec"], p["endSec"]
            if type(n) is not int or n < 1 or not 0 <= a < b <= duration or (parts and a < parts[-1]["endSec"]):
                raise ValueError("Invalid source chapter")
            parts.append({"id":f"episode-{n}", "label":f"第{n}話", "startSec":a,"endSec":b,"durationSeconds":duration,"sourceSha256":digest, **({"subtitle":p["subtitle"]} if p.get("subtitle") else {})})
        if len({p["id"] for p in parts}) != len(parts):
            raise ValueError("Duplicate source chapter")
    else:
        # Do not assign a compilation an invented episode number if boundaries are unknown.
        if (meta.get("partCount") or 1) > 1:
            raise ValueError("Chapter boundaries required for multi-episode source")
        parts = [{"id":"episode-1","label":"全編","startSec":0,"endSec":duration,"durationSeconds":duration,"sourceSha256":digest}]
    old_records = [r for r in [ep.get("recording"), *ep.get("additionalRecordings",[])] if r]
    records = {r["id"]:r for r in old_records}
    added = 0
    reused = 0
    if len(parts)>1 and meta.get("partCount") is None:
        numbers = [int(p["id"].split("-")[-1]) for p in parts]
        if numbers == list(range(1,len(parts)+1)):
            meta["partCount"] = len(parts)
    for part in parts:
        rid = part["id"]
        if not re.fullmatch(r"[a-z0-9][a-z0-9_-]{0,79}",rid):
            raise ValueError("Invalid recording ID")
        if meta.get("partCount") and rid not in {f"episode-{n}" for n in range(1,meta["partCount"]+1)}:
            raise ValueError("Recording outside registered part count")
        existing = records.get(rid)
        if existing:
            if existing.get("sourceSha256") not in (None,digest):
                raise ValueError("Source changed; existing dialogue preserved")
            if not all(isinstance(t.get("text"),str) and t["text"].strip() for t in existing["turns"]):
                raise ValueError("Legacy recording needs source-bound migration")
            reused += len(existing["turns"])
            continue
        if old_records and not meta.get("partCount") and not source_parts:
            raise ValueError("Register chapter count before adding more recordings")
        a,b = part["startSec"],part["endSec"]
        rows = []
        rejected = []
        prev = None
        for c in sorted(scan["candidates"],key=lambda c:(c["startSec"],c.get("sampleSec",c["startSec"]))):
            t = c["startSec"]
            if c.get("excluded") or not a <= t < b:
                continue
            raw = c.get("privateText")
            if not isinstance(raw,str) or not raw.strip():
                continue
            normalized = norm(raw)
            if rejected_candidate(c):
                rejected.append({"startSec": math.floor(t), "reason": "primary_blank_secondary_disagrees"})
                continue
            speaker = resolve_speaker(c, known)
            if not re.search(r"[ぁ-ゖァ-ヺ一-龯々]",normalized) and not (speaker and re.fullmatch(r"[.…!?。、ー・「」『』]+", normalized)):
                continue
            if prev and prev[:2]==(normalized,speaker) and t-prev[2]<=12:
                prev=(normalized,speaker,t)
                continue
            start=max(a,min(b-1,math.floor(t)))
            ident=f"t{len(rows)+1:04d}"
            fingerprint=hashlib.sha256(f"{vid}/{rid}/{digest}/{t}/{speaker}/{raw}".encode()).hexdigest()[:16]
            rows.append({"id":ident,"startSec":start,"endSec":min(b,start+1),"speakerId":speaker,
                         "summary":"画面文字のOCR一次候補","text":raw,"scene":part["label"],"targetIds":[],"mentionedIds":[],
                         "fingerprint":fingerprint,"ocrReview":bool(c.get("requiresReview") or speaker is None),
                         "screenKind":"screen_description" if normalized.startswith("(") else "speech"})
            prev=(normalized,speaker,t)
        if not rows:
            continue
        records[rid]={"schemaVersion":1,**{k:v for k,v in part.items() if k not in ("startSec","endSec")},
                      "status":"screen_semantic_candidate","coverageStatus":"ocr_first_pass","turns":rows,"commentaryPoints":[],"ocrAudit":{"reextract":rejected}}
        added += len(rows)
    if not records:
        raise ValueError("No screen text to register")
    if added:
        ordered=sorted(records.values(),key=lambda r:(int(r["id"][8:]) if re.fullmatch(r"episode-\d+",r["id"]) else 10**9,r["id"]))
        ep["recording"], ep["additionalRecordings"]=ordered[0],ordered[1:]
        if source_parts and not recording:
            ep["source"]["sourceParts"]=source_parts
            meta["sourceParts"]=source_parts
        meta["characterIds"]=sorted(set(meta["characterIds"])|{t["speakerId"] for r in ordered for t in r["turns"] if t["speakerId"]})
        meta["mentionedIds"]=sorted(set(meta["mentionedIds"])-set(meta["characterIds"]))
        ep["analysis"]["note"]="画面文字のOCR一次取得。誤読や欠落は別途照合。セリフの要約は生成しない。"
        write(root/meta["file"],ep)
        write(root/"catalog.json",catalog)
    return {"videoId":vid,"status":"original_registered","applied":True,"originalAdded":added,"originalReused":reused,"recordings":len(records),"readerComplete":all(all(t.get("text") for t in r["turns"]) for r in records.values())}

