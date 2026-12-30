#!/usr/bin/env python3
"""Register a provided recording without requiring a matching YouTube URL.

Run locally against a downloaded or Drive-synced file. Store only source identity
and duration in the site registry. File paths and queue manifest remain private.
"""
import argparse
import math
from pathlib import Path
from commu_source import is_recording_source, probe
from commu_ingest import checked_text
from commu_pipeline import CATEGORIES, ROOT, read, write
from commu_batch import file_digest


def register(root, identifier, title, category, paths, manifest, model=None):
    if not is_recording_source(identifier) or category not in CATEGORIES:
        raise ValueError("Invalid recording source ID or category")
    title=checked_text(title,180)
    paths=[str(Path(p).expanduser().absolute()) for p in paths]
    available=next((Path(p) for p in paths if Path(p).is_file()),None)
    if available is None:
        raise FileNotFoundError("No local or Drive-synced file")
    duration=math.ceil(probe(available)[0])
    entry={"id":identifier,"title":title,"category":category,"durationSeconds":duration}
    registry=root/"recording-sources.json"
    sources=read(registry,{"schemaVersion":1,"sources":[]})
    existing=next((r for r in sources["sources"] if r["id"]==identifier),None)
    if existing is not None and existing!=entry:
        raise ValueError("Source ID already registered with different metadata")
    # Do not persist private local paths inside the website or repository.
    manifest=manifest.resolve()
    repository=next((parent for parent in root.resolve().parents if (parent/".git").exists()),None)
    if root.resolve() in manifest.parents or (repository and repository in manifest.parents) or "fukuoka-trip-deploy" in manifest.parts:
        raise ValueError("Private manifest must live outside the website")
    job={"recordingSourceId":identifier,"alignment":"recording_seconds",
         "recordingId":"episode-1","recordingLabel":"提供録画",
         "fileCandidates":paths,"expectedSha256":file_digest(available)}
    if model:job["model"]=model
    queue=read(manifest,{"schemaVersion":1,"jobs":[]})
    prior=next((j for j in queue["jobs"] if j.get("recordingSourceId")==identifier),None)
    if prior:
        if prior!=job:raise ValueError("Existing job differs; review private manifest first")
    else:queue["jobs"].append(job)
    if existing is None:sources["sources"].append(entry)
    write(registry,sources)
    write(manifest,queue)
    return {"recordingSourceId":identifier,"durationSeconds":duration,"status":"input_ready"}

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--root",type=Path,default=ROOT)
    p.add_argument("--id",required=True)
    p.add_argument("--title",required=True)
    p.add_argument("--category",required=True,choices=CATEGORIES)
    p.add_argument("--file",action="append",required=True)
    p.add_argument("--manifest",required=True,type=Path)
    p.add_argument("--model")
    a=p.parse_args()
    print(register(a.root,a.id,a.title,a.category,a.file,a.manifest,a.model))

if __name__=="__main__":main()
