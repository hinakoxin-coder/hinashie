#!/usr/bin/env python3
"""Private recording transfer queue. Never publishes dialogue or credentials.

Authorized inputs only. Local exports and existing video-only downloader are
resolved by commu_source. Use either a configured Drive sync folder or the
official Drive API with separately authorized credentials.
"""
import argparse
import hashlib
import json
import os
import re
from pathlib import Path
from commu_source import resolve, source_id
from commu_stage import stage


def file_hash(path):
    with Path(path).open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()


def valid_attachment(meta, info):
    return (str(meta.get("size")) == str(info["size"])
            and (meta.get("sha256Checksum") == info["sha256"]
                 or (not meta.get("sha256Checksum") and meta.get("md5Checksum") == info["md5"])))


class SyncDestination:
    def __init__(self, folder):
        self.folder = Path(folder).resolve(strict=True)
        if not self.folder.is_dir():
            raise ValueError("Configured Drive sync folder must exist")

    def put(self, vid, info):
        # The content-addressed name and atomic staging prevent partial reads
        # and duplicate copies. This proves local delivery, not cloud sync.
        result = stage(info["file"], self.folder, info["size"], info["md5"])
        if result["sha256"] != info["sha256"]:
            raise ValueError("Drive sync copy mismatch")
        return {"status":"sync_folder_ready","file":result["file"]}


class ApiDestination:
    def __init__(self, service, folder, media_factory):
        if not re.fullmatch(r"[A-Za-z0-9_-]+", folder):
            raise ValueError("Drive folder ID required")
        self.service, self.folder, self.media_factory = service, folder, media_factory
        meta = service.files().get(fileId=folder, fields="id,mimeType,capabilities(canAddChildren)", supportsAllDrives=True).execute()
        if meta.get("mimeType") != "application/vnd.google-apps.folder" or not meta.get("capabilities",{}).get("canAddChildren"):
            raise PermissionError("Destination must be an authorized writable folder")

    def put(self, vid, info):
        files=self.service.files()
        fields="id,name,size,sha256Checksum,md5Checksum"
        q=(f"'{self.folder}' in parents and trashed = false and "
           f"appProperties has {{ key='commuSha256' and value='{info['sha256']}' }}")
        token=None
        while True:
            page=files.list(q=q,fields=f"nextPageToken,files({fields})",pageSize=100,pageToken=token,
                            supportsAllDrives=True,includeItemsFromAllDrives=True).execute()
            for previous in page.get("files",[]):
                if valid_attachment(previous,info):
                    return {"status":"drive_verified","driveFileId":previous["id"],"reused":True}
                raise ValueError("Existing Drive file checksum mismatch")
            token=page.get("nextPageToken")
            if not token:break
        media=self.media_factory(info["file"],mimetype="video/mp4",chunksize=8*1024*1024,resumable=True)
        req=files.create(body={"name":f"{vid}-{info['sha256'][:12]}.mp4","parents":[self.folder],
                              "appProperties":{"commuSha256":info["sha256"]}},
                         media_body=media,fields=fields,supportsAllDrives=True)
        response=None
        while response is None:
            _,response=req.next_chunk(num_retries=2)
        # Read back authoritative metadata; no silent success.
        completed=files.get(fileId=response["id"],fields=fields,supportsAllDrives=True).execute()
        if not valid_attachment(completed,info):
            raise ValueError("Uploaded Drive file checksum mismatch")
        return {"status":"drive_verified","driveFileId":completed["id"],"reused":False}


def api_destination(folder):
    import google.auth
    from googleapiclient.discovery import build
    from googleapiclient.http import MediaFileUpload
    creds,_=google.auth.default(scopes=["https://www.googleapis.com/auth/drive.file"])
    return ApiDestination(build("drive","v3",credentials=creds,cache_discovery=False),folder,MediaFileUpload)


def run_transfer(jobs,cache,destination,resolver=resolve):
    cache=Path(cache).resolve()
    reports=[]
    for job in jobs:
        vid=None
        try:
            vid=source_id(job)
            path=resolver(job,cache)
            info=stage(path,cache/"staged",job.get("expectedSize"),job.get("expectedMd5"))
            if not (job.get("file") or job.get("fileCandidates")) and info["hasAudio"]:
                raise ValueError("External acquisition must be video-only")
            if job.get("expectedSha256") and job["expectedSha256"]!=info["sha256"]:
                raise ValueError("Source checksum mismatch")
            result=destination.put(vid,info)
            reports.append({"sourceId":vid,"sha256":info["sha256"],"size":info["size"],
                            "durationSeconds":info["durationSeconds"],**result})
        except Exception as exc:
            # No credentials, URLs, raw dialogue or filesystem paths in errors.
            reports.append({"sourceId":vid,"status":"needs_attention","errorType":type(exc).__name__})
    return reports


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("manifest",type=Path)
    p.add_argument("--cache",type=Path,required=True)
    d=p.add_mutually_exclusive_group(required=True)
    d.add_argument("--sync-dir",type=Path)
    d.add_argument("--folder-id")
    a=p.parse_args()
    dest=SyncDestination(a.sync_dir) if a.sync_dir else api_destination(a.folder_id)
    reports=run_transfer(json.loads(a.manifest.read_text(encoding="utf8"))["jobs"],a.cache,dest)
    print(json.dumps(reports,ensure_ascii=False,indent=2))
    return int(any(r["status"]=="needs_attention" for r in reports))


if __name__=="__main__":
    raise SystemExit(main())
