"""Publish encrypted, source-bound dialogue. Plain text and key stay private."""
import base64
import json
import os
import re
from pathlib import Path
from commu_pipeline import read, write, ROOT


def encode(value):
    return base64.urlsafe_b64encode(value).decode().rstrip("=")


def decode_key(token):
    if not isinstance(token,str) or not re.fullmatch(r"[A-Za-z0-9_-]{43}",token):
        raise ValueError("Reader key must be a private 32-byte base64url token")
    return base64.urlsafe_b64decode(token+"=")


def attach_dialogue(episode, payload, token):
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    if payload.get("schemaVersion")!=1 or payload.get("episodeId")!=episode["id"]:
        raise ValueError("Different episode")
    rec=next((r for r in [episode.get("recording"),*episode.get("additionalRecordings",[])] if r and r["id"]==payload.get("recordingId")),None)
    if not rec or len(rec["turns"])!=len(payload.get("turns",[])):
        raise ValueError("Incomplete or unrelated recording")
    turns=[]
    for a,b in zip(rec["turns"],payload["turns"]):
        if any(a[k]!=b.get(k) for k in ("id","speakerId","fingerprint")) or not isinstance(b.get("text"),str) or not b["text"].strip():
            raise ValueError("Invalid dialogue source or missing text")
        turns.append({k:b[k] for k in ("id","speakerId","fingerprint","text")})
    key=decode_key(token)
    data={"schemaVersion":1,"episodeId":episode["id"],"recordingId":rec["id"],"turns":turns}
    plain=json.dumps(data,ensure_ascii=False,separators=(",",":")).encode()
    aad=(episode["id"]+"/"+rec["id"]).encode()
    old=rec.get("privateDialogue")
    if old:
        try:
            before=AESGCM(key).decrypt(base64.urlsafe_b64decode(old["iv"]+"="*((-len(old["iv"]))%4)),base64.urlsafe_b64decode(old["data"]+"="*((-len(old["data"]))%4)),aad)
            if json.loads(before)==data:return False
        except Exception as exc:
            raise ValueError("Existing reader cannot be decrypted with this key") from exc
    nonce=os.urandom(12)
    rec["privateDialogue"]={"iv":encode(nonce),"data":encode(AESGCM(key).encrypt(nonce,plain,aad))}
    return True


def seal_file(episode_path, payload, token):
    episode=read(episode_path,{})
    changed=attach_dialogue(episode,payload,token)
    if changed:write(episode_path,episode)
    return changed
