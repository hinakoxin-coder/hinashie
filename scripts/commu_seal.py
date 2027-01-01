"""Attach user-provided, source-bound dialogue to the ordinary site reader."""
import base64
from commu_pipeline import read, write

def encode(value):
    return base64.urlsafe_b64encode(value).decode().rstrip("=")

def attach_dialogue(episode, payload, token=None):
    # Optional legacy token argument is ignored; it is never stored or required.
    if payload.get("schemaVersion")!=1 or payload.get("episodeId")!=episode["id"]:
        raise ValueError("Different episode")
    rec=next((r for r in [episode.get("recording"),*episode.get("additionalRecordings",[])] if r and r["id"]==payload.get("recordingId")),None)
    if not rec or len(rec["turns"])!=len(payload.get("turns",[])):
        raise ValueError("Incomplete or unrelated recording")
    if rec.get("privateDialogue"):
        raise ValueError("Migrate the existing encrypted recording before attaching new text")
    for a,b in zip(rec["turns"],payload["turns"]):
        if any(a[k]!=b.get(k) for k in ("id","speakerId","fingerprint")) or not isinstance(b.get("text"),str) or not b["text"].strip():
            raise ValueError("Invalid dialogue source or missing text")
        if a.get("text") and a["text"]!=b["text"]:
            raise ValueError("Explicit correction required for an existing original")
    changed=any(a.get("text")!=b["text"] for a,b in zip(rec["turns"],payload["turns"]))
    for a,b in zip(rec["turns"],payload["turns"]):
        a["text"]=b["text"]
    return changed

def seal_file(episode_path, payload, token=None):
    episode=read(episode_path,{})
    changed=attach_dialogue(episode,payload)
    if changed:write(episode_path,episode)
    return changed
