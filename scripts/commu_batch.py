#!/usr/bin/env python3
"""Run a folder/Drive-synced recording queue using local OCR and a local model.
The manifest explicitly maps each recording to its source video timeline.
"""
import argparse
import hashlib
import json
from pathlib import Path
from commu_knowledge import ROOT, read
from commu_pipeline import write
from commu_ingest import import_bundle, summarize, source_metadata, stable

def file_digest(path):
    h=hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda:f.read(4*1024*1024),b""):h.update(chunk)
    return h.hexdigest()

def run_queue(root, jobs, cache, apply=False, scan_fn=None, summarize_fn=summarize):
    custom_scan=scan_fn is not None
    if scan_fn is None:
        from commu_local import scan as scan_fn
    cache.mkdir(parents=True,exist_ok=True)
    reports=[]
    for job in jobs:
        vid=job.get("videoId")
        try:
            if job.get("alignment")!="same_video_seconds":raise ValueError("Explicit source alignment required")
            source_metadata(root,vid)
            path=Path(job["file"]).expanduser().resolve()
            regions=[job["dialogueRegion"],job["nameRegion"]]
            for rect in regions:
                if len(rect)!=4 or not (0<=rect[0]<rect[2]<=1 and 0<=rect[1]<rect[3]<=1):raise ValueError("Invalid region")
            # No network download. Reuse completed OCR when the recording and crop are identical.
            backend=job.get("ocrBackend","rapid")
            if backend not in ("rapid","tesseract"):raise ValueError("Unknown OCR backend")
            key=stable(file_digest(path),regions,job.get("seconds",0),"ocr-v4",backend,job.get("playerLabel"))
            ocr_path=cache/(key+".ocr.json")
            if not ocr_path.exists():
                args=(path,regions[0],job.get("seconds",0),regions[1],True)
                write(ocr_path,scan_fn(*args) if custom_scan else scan_fn(*args,backend=backend,player_label=job.get("playerLabel")))
            bundle_path=cache/(stable(key,vid,job["offset"],job["model"],job.get("playerLabel"))+".summary.json")
            bundle=summarize_fn(root,read(ocr_path,{}),vid,job["model"],bundle_path,job.get("playerLabel"),job["offset"])
            # A failed/unknown recording doesn't hold up other recordings.
            report=import_bundle(root,bundle,apply)
            report["held"]=len(bundle.get("held",[]))
            reports.append(report)
        except Exception as exc:
            # No exception payload or raw text in a public job report.
            reports.append({"videoId":vid,"status":"needs_attention","errorType":type(exc).__name__})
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
