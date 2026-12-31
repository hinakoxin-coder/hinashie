"""Bounded, resumable OCR windows for authorized local game recordings."""
import json
import math
import os
import tempfile
from pathlib import Path
from commu_reconcile import key


def atomic_json(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp = tempfile.mkstemp(dir=path.parent, prefix=".checkpoint-")
    try:
        with os.fdopen(fd, "w", encoding="utf8") as f:
            json.dump(data, f, ensure_ascii=False, separators=(",",":"))
            f.flush()
            os.fsync(f.fileno())
        os.replace(tmp, path)
    finally:
        Path(tmp).unlink(missing_ok=True)


def windows(duration, size=60, overlap=4):
    if not math.isfinite(duration) or not 0 < duration < 86400:
        raise ValueError("Invalid source duration")
    if type(size) is not int or not 20 <= size <= 120 or type(overlap) is not int or not 1 <= overlap <= 8:
        raise ValueError("Invalid chunk configuration")
    return [(max(0, i*size-overlap), min(duration, (i+1)*size+overlap))
            for i in range(math.ceil(duration/size))]


def merge(scans):
    """Deduplicate only identical overlapping cross-window candidates.
    Preserve all divergent alternatives and flag them for review."""
    result=[]
    for idx, scan in enumerate(scans):
        for original in scan["candidates"]:
            row=dict(original)
            row["flags"]=list(row.get("flags", []))
            row["chunkIndices"]=[idx]
            duplicate=None
            conflicts=[]
            for previous in reversed(result):
                if idx in previous["chunkIndices"]:
                    continue
                if min(row["sampleSec"],previous["sampleSec"])-max(row["startSec"],previous["startSec"]) < .25:
                    continue
                if (row.get("speakerId") and row["speakerId"]==previous.get("speakerId")
                        and key(row.get("privateText")) and key(row.get("privateText"))==key(previous.get("privateText"))):
                    duplicate=previous
                    break
                conflicts.append(previous)
            if duplicate is not None:
                duplicate["startSec"]=min(row["startSec"],duplicate["startSec"])
                duplicate["sampleSec"]=max(row["sampleSec"],duplicate["sampleSec"])
                duplicate["chunkIndices"].append(idx)
                duplicate["flags"]=sorted(set(duplicate["flags"]+row["flags"]))
                duplicate["requiresReview"]=bool(duplicate.get("requiresReview") or row.get("requiresReview"))
                continue
            if conflicts:
                for r in [row,*conflicts]:
                    if "chunk_boundary_disagreement" not in r["flags"]:
                        r["flags"].append("chunk_boundary_disagreement")
                    r["requiresReview"]=True
                    r["reviewHold"]="needs_screen_review"
            result.append(row)
    return sorted(result,key=lambda r:(r["startSec"],r["sampleSec"]))


def scan_in_chunks(video, cache, *, source_sha256, duration, backend, player_label=None, people=None,
                   chunk_seconds=60, overlap=4, max_chunks=2, scan_fn=None):
    if type(max_chunks) is not int or not 1 <= max_chunks <= 120:
        raise ValueError("Invalid run budget")
    if scan_fn is None:
        from commu_ffmpeg import scan_report
        scan_fn=scan_report
    plan=windows(duration,chunk_seconds,overlap)
    cache=Path(cache)
    binding={"version":1,"sourceSha256":source_sha256,"backend":backend,"playerLabel":player_label,
             "duration":duration,"windows":[list(x) for x in plan]}
    done={}; errors=[]; attempted=0
    for i,(start,end) in enumerate(plan):
        filename=cache/f"chunk-{i:04d}.json"
        if filename.exists():
            saved=json.loads(filename.read_text(encoding="utf8"))
            if saved.get("binding")!=binding or saved.get("index")!=i or not isinstance(saved.get("scan",{}).get("candidates"),list):
                raise ValueError("Invalid chunk checkpoint")
            done[i]=saved["scan"]
            continue
        if attempted>=max_chunks:
            continue
        attempted+=1
        try:
            scan=scan_fn(video,backend_name=backend,player_label=player_label,people=people,
                         review_dir=cache/f"frames-{i:04d}",start=start,end=end)
            if not isinstance(scan.get("candidates"),list):
                raise ValueError("Invalid OCR output")
            for r in scan["candidates"]:
                if not start-.5 <= r["startSec"] <= r["sampleSec"] <= end+.5:
                    raise ValueError("Candidate outside chunk")
            atomic_json(filename,{"binding":binding,"index":i,"scan":scan})
            done[i]=scan
        except Exception as exc:
            errors.append({"index":i,"errorType":type(exc).__name__})
    progress={"done":len(done),"total":len(plan),"attempted":attempted,"errors":errors,
              "pending":[i for i in range(len(plan)) if i not in done]}
    if len(done)!=len(plan):
        return {"status":"chunk_pending","progress":progress}
    ordered=[done[i] for i in range(len(plan))]
    rows=merge(ordered)
    audits=[s.get("visualAudit",{}) for s in ordered]
    return {"status":"candidate_only","schemaVersion":1,"source":"local_video","privateTextIncluded":True,
            "candidates":rows,"reviewCount":sum(bool(r.get("requiresReview")) for r in rows),
            "progress":progress,"visualAudit":{"status":"candidate_only","chunkAudits":audits,
            "uncoveredBodySignals":[x for a in audits for x in a.get("uncoveredBodySignals",[])],
            "recovery":{"recoveredCandidates":sum(a.get("recovery",{}).get("recoveredCandidates",0) for a in audits),
                        "deferred":[x for a in audits for x in a.get("recovery",{}).get("deferred",[])],
                        "failures":[x for a in audits for x in a.get("recovery",{}).get("failures",[])]},
            "secondaryOcr":{"status":"chunkwise"}}}
