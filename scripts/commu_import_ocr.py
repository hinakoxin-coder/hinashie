"""Import a saved first-pass OCR checkpoint into the ordinary dialogue reader.

No inferred text, speaker assignment, or verification. Keep the source checkpoint
as the audit material; reject non-Japanese UI noise and adjacent exact repeats
only, and mark all results provisional. No reader key is required.
"""
import argparse, hashlib, json, math, re, sys, unicodedata
from pathlib import Path
from commu_seal import attach_dialogue
from commu_ocr_quality import rejected_candidate, resolve_speaker

def norm(s):
    return re.sub(r"\s+", "", unicodedata.normalize("NFKC", s or ""))

def import_ocr(episode, parts, candidates, known, token=None):
    if episode.get("recording") or episode.get("additionalRecordings"):
        raise ValueError("Refusing to overwrite a recording")
    candidates = sorted(candidates, key=lambda c: (c["startSec"], c["sampleSec"]))
    recs, payloads, audit = [], [], []
    for part in parts:
        number, start, end = (part[k] for k in ("number", "startSec", "endSec"))
        rows, private, dropped = [], [], {"noise": 0, "repeat": 0}
        rejected = []
        prev = None
        within = [c for c in candidates if start <= c["startSec"] < end]
        for c in within:
            raw = c.get("privateText") or ""
            t = norm(raw)
            flags = list(c.get("flags") or [])
            if rejected_candidate(c):
                rejected.append({"startSec": math.floor(c["startSec"]), "reason": "primary_blank_secondary_disagrees"})
                dropped["noise"] += 1
                continue
            speaker = resolve_speaker(c, known)
            # Noise without any Japanese characters is not a dialogue candidate.
            # Keep punctuation-only screen turns if a speaker is recognized.
            if not re.search(r"[ぁ-ゖァ-ヺ一-龯々]", t) and not (speaker and re.fullmatch(r"[.…!?。、ー・「」『』]+", t)):
                dropped["noise"] += 1
                continue
            if prev and t == prev[0] and (speaker == prev[1] or speaker is None) and c["startSec"] - prev[2] <= 12:
                dropped["repeat"] += 1
                prev = (prev[0], prev[1], c["startSec"])
                continue
            # Existing recognition only. Never change the OCR text on import.
            turn_id = "t%04d" % (len(rows) + 1)
            at = max(start, min(end-1, math.floor(c["startSec"])))
            fp = hashlib.sha256(f'{episode["id"]}/{number}/{turn_id}/{c["startSec"]}/{speaker}/{raw}'.encode()).hexdigest()[:16]
            held = bool(c.get("requiresReview") or speaker is None)
            rows.append(dict(id=turn_id,startSec=at,endSec=min(end,at+1),speakerId=speaker,
                             summary="画面文字のOCR一次候補（未照合）",scene=f"第{number}話",targetIds=[],mentionedIds=[],fingerprint=fp,
                             ocrReview=held,screenKind="screen_description" if t.startswith("(") else "speech"))
            private.append(dict(id=turn_id,speakerId=speaker,fingerprint=fp,text=raw))
            prev = (t,speaker,c["startSec"])
        if not rows:
            raise ValueError(f"No candidates for chapter {number}")
        rec_id = f"episode-{number}"
        recs.append(dict(schemaVersion=1,id=rec_id,label=f"第{number}話",durationSeconds=episode["source"]["durationSeconds"],
                         status="screen_semantic_candidate",coverageStatus="ocr_first_pass",turns=rows,commentaryPoints=[],
                         ocrAudit=dict(input=len(within), retained=len(rows),held=sum(t["ocrReview"] for t in rows),**dropped, reextract=rejected)))
        payloads.append(dict(schemaVersion=1,episodeId=episode["id"],recordingId=rec_id,turns=private))
        audit.append(dict(number=number,**recs[-1]["ocrAudit"]))
    episode["recording"], episode["additionalRecordings"] = recs[0], recs[1:]
    for payload in payloads:
        attach_dialogue(episode,payload)
    return audit

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--checkpoint",type=Path,required=True);p.add_argument("--key",type=Path,help="Deprecated; no key needed")
    p.add_argument("--characters",type=Path,required=True);p.add_argument("--output",type=Path,required=True)
    args=p.parse_args()
    load=lambda p:json.loads(p.read_text(encoding="utf-8"))
    ep=load(args.checkpoint/"new-episode.json");meta=next(x for x in load(args.checkpoint/"catalog.json")["episodes"] if x["id"]==ep["id"])
    ep["source"]["sourceParts"]=meta["sourceParts"]
    candidates=[]
    for f in sorted(args.checkpoint.glob("misuzu_*.json")):
        # Checkpoint uses 900-second split files; OCR times are local to each.
        offset=int(re.match(r"misuzu_(\d+)_",f.name).group(1))*900
        for c in load(f)["candidates"]:
            candidates.append({**c,"startSec":c["startSec"]+offset,"sampleSec":c["sampleSec"]+offset})
    audit=import_ocr(ep,meta["sourceParts"],candidates,{x["id"]:x for x in load(args.characters)["characters"]})
    ep["analysis"]["note"] += " OCR一次候補を話ごとに登録。未照合の原文候補であり、確定原文ではない。既存の要旨・考察と分離。"
    # One JSON line per turn avoids connector line-length truncation. Store original text in the turn itself.
    compact=lambda x:json.dumps(x,ensure_ascii=False,separators=(",",":"))
    def rec_lines(r):
        prefix={k:v for k,v in r.items() if k!="turns"}
        return compact(prefix)[:-1]+',"turns":[\n'+",\n".join(map(compact,r["turns"]))+'\n]}'
    base={k:v for k,v in ep.items() if k not in ("recording","additionalRecordings")}
    out="{"+",\n".join(compact(k)+":"+("[\n"+",\n".join(map(compact,v))+"\n]" if k in ("evidence","claims") else compact(v)) for k,v in base.items())+',"recording":'+rec_lines(ep["recording"])+',"additionalRecordings":[\n'+",\n".join(rec_lines(r) for r in ep["additionalRecordings"])+'\n]}\n'
    args.output.write_text(out,encoding="utf-8")
    for s,a,b in [(1,1,10),(2,11,20),(3,21,27),(4,28,37)]:
        rows=audit[a-1:b]; print("STEP",s, {k:sum(r[k] for r in rows) for k in ("input","retained","held","noise","repeat")})
    print("rows",len(audit),"bytes",args.output.stat().st_size)

if __name__=="__main__":
    main()

