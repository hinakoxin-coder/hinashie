#!/usr/bin/env python3
"""Resumable queue: authorized local/YouTube video-only input, screen OCR,
selective review, optional loopback summarization and source-linked publication."""
import argparse
import hashlib
import json
import math
import os
from pathlib import Path
from commu_knowledge import ROOT, read
from commu_pipeline import write
from commu_ingest import import_bundle, summarize, source_metadata, stable, get_people
from commu_source import source_id, resolve, probe, is_recording_source
from commu_review import apply_review, template
from commu_duplicate import possible_duplicates

def file_digest(path):
    h=hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda:f.read(4*1024*1024),b""):h.update(chunk)
    return h.hexdigest()

def run_queue(root, jobs, cache, apply=False, scan_fn=None, summarize_fn=summarize):
    cache.mkdir(parents=True,exist_ok=True)
    reports=[]
    for job in jobs:
        vid=job.get("videoId")
        progress={}
        try:
            vid=source_id(job)
            alignment=job.get("alignment")
            if alignment not in ("same_video_seconds","recording_seconds"):raise ValueError("Explicit source alignment required")
            if is_recording_source(vid) and alignment!="recording_seconds":raise ValueError("Recording source requires recording alignment")
            _,meta,episode=source_metadata(root,vid)
            resume=job.get("resumeKey")
            if resume is not None:
                import re
                if not isinstance(resume,str) or not re.fullmatch("[a-f0-9]{20}",resume):raise ValueError("Invalid resume key")
                saved=read(cache/(resume+".source.json"),{})
                if saved.get("videoId")!=vid or saved.get("alignment")!=alignment or saved.get("offset")!=job.get("offset",0):
                    raise ValueError("Checkpoint source mismatch")
                digest=saved["sourceSha256"]
            else:
                path=resolve(job,cache)
                digest=file_digest(path)
            if job.get("expectedSha256") and digest!=job["expectedSha256"]:raise ValueError("Recording bytes differ from registered source")
            recording=None
            offset=job.get("offset",0)
            if type(offset) is not int:raise ValueError("Integer offset required")
            if alignment=="recording_seconds":
                if offset!=0:raise ValueError("Independent recording offset must be zero")
                duration=saved["recording"]["durationSeconds"] if resume else math.ceil(probe(path)[0])
                if is_recording_source(vid) and duration!=meta["durationSeconds"]:raise ValueError("Recording source duration mismatch")
                recording={"id":job["recordingId"],"label":job["recordingLabel"],"durationSeconds":duration,"sourceSha256":digest}
            elif not resume and not (job.get("file") or job.get("fileCandidates")):
                # An incomplete download cannot quietly be treated as a full source.
                duration=probe(path)[0]
                if abs(duration-meta["durationSeconds"])>2:raise ValueError("Source duration mismatch")
            regions=[job.get("dialogueRegion"),job.get("nameRegion")]
            if any(regions):
                for rect in regions:
                    if rect is None or len(rect)!=4 or not (0<=rect[0]<rect[2]<=1 and 0<=rect[1]<rect[3]<=1):raise ValueError("Invalid region")
            elif job.get("seconds",0):raise ValueError("Use startSec/endSec for default layout")
            start,end=job.get("startSec",0),job.get("endSec")
            if type(start) not in (int,float) or not math.isfinite(start) or start<0 or (end is not None and (type(end) not in (int,float) or not math.isfinite(end) or end<=start)):raise ValueError("Invalid scan window")
            if (start or end is not None) and (all(regions) or scan_fn is not None):raise ValueError("Window support requires default layout scanner")
            backend=job.get("ocrBackend","rapid")
            if backend not in ("rapid","tesseract"):raise ValueError("Unknown OCR backend")
            # Prior successful v4 cache retained for explicitly supplied regions.
            key=stable(digest,regions,job.get("seconds",0),"ocr-v4",backend,job.get("playerLabel")) if all(regions) else stable(digest,"portrait-v1","ocr-v5",backend,job.get("playerLabel"))
            if start or end is not None:key=stable(key,start,end)
            chunk_seconds=job.get("chunkSeconds")
            if chunk_seconds is not None:
                if start or end is not None or any(regions) or scan_fn is not None:
                    raise ValueError("Chunk mode requires default full recording layout")
                key=stable(key,"chunks-v1",chunk_seconds,job.get("chunkOverlap",4))
            ocr_path=cache/(key+".ocr.json")
            binding={"videoId":vid,"alignment":alignment,"offset":offset,"sourceSha256":digest,"recording":recording}
            if resume and (key!=resume or not ocr_path.is_file() or any(saved.get(k)!=v for k,v in binding.items()) or file_digest(ocr_path)!=saved.get("ocrSha256")):
                raise ValueError("Checkpoint mismatch")
            if not ocr_path.exists():
                if job.get("ocrCheckpoint"):
                    checkpoint=read(Path(job["ocrCheckpoint"]),{})
                    if checkpoint.get("sourceSha256")!=digest or checkpoint.get("backend")!=backend or checkpoint.get("cacheKey")!=key or not isinstance(checkpoint.get("scan"),dict):
                        raise ValueError("OCR checkpoint source/model mismatch")
                    scan=checkpoint["scan"]
                elif chunk_seconds is not None:
                    from commu_chunks import scan_in_chunks
                    scan=scan_in_chunks(path,cache/(key+".chunks"),source_sha256=digest,
                        duration=probe(path)[0],backend=backend,player_label=job.get("playerLabel"),
                        people=list(get_people(root).values()),chunk_seconds=chunk_seconds,
                        overlap=job.get("chunkOverlap",4),max_chunks=job.get("maxChunksPerRun",2))
                    if scan["status"]=="chunk_pending":
                        reports.append({"videoId":vid,"status":"chunk_pending","cacheKey":key,
                                        "chunkProgress":scan["progress"],"applied":False})
                        continue
                elif scan_fn is not None:
                    scan=scan_fn(path,regions[0],job.get("seconds",0),regions[1],True)
                elif all(regions):
                    from commu_local import scan as custom_scan
                    scan=custom_scan(path,regions[0],job.get("seconds",0),regions[1],True,backend=backend,player_label=job.get("playerLabel"))
                else:
                    from commu_ffmpeg import scan_report
                    scan=scan_report(path,backend_name=backend,player_label=job.get("playerLabel"),
                                     review_dir=cache/(key+".review-frames"),people=list(get_people(root).values()),start=start,end=end)
                if not isinstance(scan.get("candidates"),list):raise ValueError("Invalid OCR output")
                write(ocr_path,scan)
            scan=read(ocr_path,{})
            if not resume:
                write(cache/(key+".source.json"),{**binding,"ocrSha256":file_digest(ocr_path)})
            review_path=cache/(key+".review.json")
            if not review_path.exists():write(review_path,template(scan,digest))
            if job.get("reviewFile"):
                review=read(Path(job["reviewFile"]),{})
                scan=apply_review(root,scan,review,digest,job.get("playerLabel"))
            work=cache/(key+".work.json")
            review_data=review if job.get("reviewFile") else template(scan,digest)
            write(work,{"schemaVersion":1,"candidates":[{field:r.get(field) for field in ("startSec","sampleSec","speakerId","speakerScreenLabel","privateText","requiresReview")} for r in scan["candidates"]],"review":review_data})
            audit=scan.get("visualAudit") or {}
            recovery=audit.get("recovery") or {}
            diagnostics={"uncoveredIntervals":len(audit.get("uncoveredBodySignals",[])),
                         "recoveredCandidates":recovery.get("recoveredCandidates",0),
                         "deferredIntervals":len(recovery.get("deferred",[])),
                         "failedRecoveryIntervals":len(recovery.get("failures",[])),
                         "secondaryOcr":audit.get("secondaryOcr",{}).get("status","not_run"),
                         "coverageVerified":False}
            progress={"cacheKey":key,"workFile":work.name,"ocrSaved":True,"scanDiagnostics":diagnostics}
            if recording:
                duplicate = [d for d in possible_duplicates(scan, recording["durationSeconds"], root)
                             if d["episodeId"] != episode["id"]]
                if duplicate:
                    reports.append({"videoId":vid,"status":"possible_duplicate_hold",
                                    "matches":duplicate,"applied":False,**progress})
                    continue
            unreviewed=sum(bool(r.get("requiresReview")) and not r.get("excluded") for r in scan["candidates"])
            excluded=sum(bool(r.get("excluded")) for r in scan["candidates"])
            if not scan["candidates"]:
                reports.append({"videoId":vid,"status":"review_needed","reason":"no_candidates","cacheKey":key,"applied":False,"scanDiagnostics":diagnostics})
                continue
            if not job.get("model"):
                reports.append({"videoId":vid,"status":"ocr_ready","workFile":work.name,"candidates":len(scan["candidates"]),"reviewPending":unreviewed,"excluded":excluded,"cacheKey":key,"applied":False,"scanDiagnostics":diagnostics})
                continue
            # Review corrections must invalidate the summary, not the expensive OCR.
            summary_key=stable(key,vid,offset,job["model"],job.get("playerLabel")) if not recording and not job.get("reviewFile") else stable(key,vid,offset,job["model"],job.get("playerLabel"),recording,scan)
            bundle_path=cache/(summary_key+".summary.json")
            args=(root,scan,vid,job["model"],bundle_path,job.get("playerLabel"),offset)
            bundle=summarize_fn(*args,recording=recording) if recording else summarize_fn(*args)
            # A failed/unknown recording doesn't hold up other recordings.
            if not bundle.get("turns"):
                reports.append({"videoId":vid,"status":"review_needed","reviewPending":unreviewed,"held":len(bundle.get("held",[])),"cacheKey":key,"applied":False})
                continue
            report=import_bundle(root,bundle,apply)
            if recording and apply:
                _,_,episode=source_metadata(root,vid)
                rec=next(r for r in [episode.get("recording"),*episode.get("additionalRecordings",[])] if r and r["id"]==recording["id"])
                dest=cache/(stable(vid,recording["id"],digest)+".reader.json")
                previous=read(dest,{"turns":[]})
                texts={t["id"]:t for t in previous["turns"]}
                published={t["id"]:t for t in rec["turns"]}
                for turn in bundle["turns"]:
                    row=published[turn["id"]]
                    i=int(turn["id"].rsplit("-",1)[1])
                    texts[row["id"]]={"id":row["id"],"speakerId":row["speakerId"],"fingerprint":row["fingerprint"],"text":scan["candidates"][i]["privateText"]}
                ready=[texts[t["id"]] for t in rec["turns"] if t["id"] in texts and texts[t["id"]]["fingerprint"]==t["fingerprint"]]
                write(dest,{"schemaVersion":1,"episodeId":episode["id"],"recordingId":rec["id"],"turns":ready})
                report["readerComplete"]=len(ready)==len(published)
                report["readerFile"]=dest.name
                # A complete, source-bound reader is automatically attached with
                # the private deployment key. No browser-side JSON upload.
                token=os.environ.get("COMMU_READER_KEY")
                if report["readerComplete"] and token:
                    from commu_seal import seal_file
                    _,meta,_=source_metadata(root,vid)
                    try:
                        seal_file(root/meta["file"],read(dest,{}),token)
                        report["readerSealed"]=True
                    except (ValueError,ImportError):
                        report["readerSealed"]=False
                        report["readerStatus"]="seal_needs_attention"
                else:
                    report["readerSealed"]=False
                    report["readerStatus"]="awaiting_private_key" if not token else "incomplete_dialogue"
            report.update(held=len(bundle.get("held",[])),reviewPending=unreviewed,excluded=excluded,cacheKey=key,scanDiagnostics=diagnostics)
            reports.append(report)
        except Exception as exc:
            # No exception payload or raw text in a public job report.
            reports.append({"videoId":vid,"status":"needs_attention","errorType":type(exc).__name__,**progress})
    return reports

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("manifest",type=Path);p.add_argument("--root",type=Path,default=ROOT)
    p.add_argument("--cache",type=Path,required=True)
    p.add_argument("--apply",action="store_true",help="Explicitly publish candidate summaries with source links")
    a=p.parse_args()
    if "fukuoka-trip-deploy" in a.cache.resolve().parts or a.root.resolve() in a.cache.resolve().parents:p.error("Private cache must be outside website")
    reports=run_queue(a.root,read(a.manifest,{})["jobs"],a.cache,a.apply)
    print(json.dumps(reports,ensure_ascii=False,indent=2))
    return int(any(r.get("status")=="needs_attention" for r in reports))

if __name__=="__main__":raise SystemExit(main())
