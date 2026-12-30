"""Resolve authorized video inputs. A YouTube URL is an identity, not a license.
Prefer the owner's local export/synced recording. Optional yt-dlp is strictly
video-only, explicitly authorized, with no cookie/authentication workaround.
"""
import json
import re
import subprocess
import sys
from pathlib import Path
from urllib.parse import urlparse,parse_qs
from commu_pipeline import VIDEO_ID

def video_id(value):
    if isinstance(value,str) and VIDEO_ID.fullmatch(value):return value
    u=urlparse(value or "")
    if u.scheme!="https" or u.username or u.password or u.port not in (None,443):raise ValueError("Unsupported source URL")
    if u.hostname in ("youtube.com","www.youtube.com","m.youtube.com") and u.path=="/watch":
        candidates=parse_qs(u.query).get("v",[])
    elif u.hostname=="youtu.be":
        candidates=[u.path.strip("/")]
    elif u.hostname in ("youtube.com","www.youtube.com") and u.path.startswith("/shorts/"):
        candidates=[u.path.split("/")[2]]
    else:raise ValueError("Unsupported YouTube URL")
    if len(candidates)!=1 or not VIDEO_ID.fullmatch(candidates[0]):raise ValueError("Invalid video ID")
    return candidates[0]

RECORDING_SOURCE_ID = re.compile(r"^recording-[a-z0-9][a-z0-9_-]{3,59}$")

def is_recording_source(value):
    return isinstance(value,str) and bool(RECORDING_SOURCE_ID.fullmatch(value))

def source_id(job):
    if job.get("recordingSourceId"):
        value=job["recordingSourceId"]
        if not is_recording_source(value) or job.get("videoId") or job.get("youtubeUrl"):
            raise ValueError("Recording source ID must be independent of YouTube")
        return value
    values=[video_id(job[k]) for k in ("videoId","youtubeUrl") if job.get(k)]
    if not values or len(set(values))!=1:raise ValueError("Conflicting/missing source ID")
    return values[0]

def probe(path,runner=subprocess.run):
    p=runner(["ffprobe","-v","error","-show_entries","format=duration:stream=codec_type,width,height","-of","json",str(path)],capture_output=True,text=True,check=True,timeout=30)
    d=json.loads(p.stdout)
    if not any(s.get("codec_type")=="video" for s in d.get("streams",[])):raise ValueError("No video stream")
    duration=float(d["format"]["duration"])
    if not 0<duration<86400:raise ValueError("Invalid duration")
    return duration,any(s.get("codec_type")=="audio" for s in d["streams"])

def resolve(job,cache,runner=subprocess.run,probe_fn=probe):
    vid=source_id(job)
    # Ordered alternatives, e.g. local file and Drive for desktop's synced copy.
    # Explicit local inputs never fall through to a remote download.
    files=job.get("fileCandidates",[])
    if not isinstance(files,list) or any(not isinstance(p,str) or not p.strip() for p in files):
        raise ValueError("Invalid file candidates")
    if job.get("file"):files=[job["file"],*files]
    if files:
        for name in files:
            path=Path(name).expanduser().resolve()
            if path.is_file():return path
        raise FileNotFoundError("Local or synced recording not found")
    if is_recording_source(vid):
        raise FileNotFoundError("Recording source requires local or synced video")
    if job.get("downloadAuthorized") is not True:
        raise PermissionError("Supply a local export or explicitly confirm authorized video-only download")
    if job.get("alignment")!="same_video_seconds" or job.get("offset",0)!=0:
        raise ValueError("A direct source download must use its own timeline")
    root=cache/"sources"/vid
    root.mkdir(parents=True,exist_ok=True)
    final=root/"source.mp4"
    if final.is_file():
        _,audio=probe_fn(final)
        if audio:raise ValueError("Cached download contains audio")
        return final
    cmd=[sys.executable,"-m","yt_dlp","--ignore-config","--compat-options","no-certifi","--no-playlist","--no-cookies","--no-cookies-from-browser",
         "--no-cache-dir","--no-progress","--no-mtime","--retries","2","--fragment-retries","2","--socket-timeout","15",
         "--format","bv[ext=mp4][acodec=none]","--output",str(final),"--continue",
         "--","https://www.youtube.com/watch?v="+vid]
    runner(cmd,capture_output=True,text=True,check=True,timeout=1800)
    if not final.is_file():raise FileNotFoundError("Video-only download incomplete")
    _,audio=probe_fn(final)
    if audio:raise ValueError("Downloaded source contains audio")
    return final
