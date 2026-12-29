"""Offline dialogue detection pilot for user-supplied recordings. No network/API calls."""
from __future__ import annotations
import argparse
from collections import Counter, deque
import os
import difflib
import hashlib
import io
import json
import re
import subprocess
import tempfile
import unicodedata
from pathlib import Path

import numpy as np
from PIL import Image

PILOT = "-RXnJy-lTLQ"


def probe(path):
    result = subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "v:0",
        "-show_frames", "-show_streams", "-show_entries",
        "frame=best_effort_timestamp_time,pkt_duration_time,duration_time:stream=width,height,duration",
        "-of", "json", str(path)])
    data = json.loads(result)
    frames, stream = data["frames"], data["streams"][0]
    pts = [float(f["best_effort_timestamp_time"]) for f in frames]
    if not pts or any(b <= a for a, b in zip(pts, pts[1:])):
        raise ValueError("Missing or non-increasing frame timestamps; review input.")
    origin = pts[0]
    pts = [p-origin for p in pts]
    last = frames[-1]
    duration = float(last.get("duration_time") or last.get("pkt_duration_time") or
                     (pts[-1]-pts[-2] if len(pts)>1 else 0))
    if duration <= 0:
        raise ValueError("Cannot determine final frame duration.")
    return stream["width"], stream["height"], pts, pts[-1]+duration


def crop(frame, rect):
    x, y, w, h = rect
    return frame[y:y+h, x:x+w]


def validate_rect(rect, width, height):
    if len(rect)!=4 or any(type(v) is not int for v in rect):
        raise ValueError("ROI must be [x,y,width,height] in original video pixels")
    x,y,w,h=rect
    if min(x,y)<0 or min(w,h)<=0 or x+w>width or y+h>height:
        raise ValueError("ROI outside frame")


def delta(a, b, pixel_threshold=20):
    return float(np.count_nonzero(np.abs(a.astype(np.int16)-b.astype(np.int16)) >= pixel_threshold)/a.size)


def normal(text):
    # Comparison only; original OCR text is preserved without rewriting.
    return re.sub(r"\s+", "", unicodedata.normalize("NFKC", text))


def exact_names(doc):
    names = {}
    for c in doc["characters"]:
        for name in [c["name"], *c.get("aliases", [])]:
            names.setdefault(normal(name), set()).add(c["id"])
    return names


def parse_tesseract_tsv(raw):
    groups={}
    conf=[]
    # OCR can include quote marks, tabs or malformed TSV lines. Do not let
    # CSV quoting combine unrelated records; require the expected columns.
    for line in raw.decode("utf-8",errors="replace").splitlines():
        cols=line.split("\t",11)
        if len(cols)!=12 or cols[0]!="5" or not cols[11].strip():
            continue
        try: confidence=float(cols[10])
        except ValueError:continue
        key=tuple(cols[2:5])
        groups.setdefault(key,[]).append(cols[11])
        conf.append(confidence)
    # Tesseract's inserted word separators remain in the raw candidate.
    return {"text":"\n".join(" ".join(v) for v in groups.values()),
            "confidence": round(min(conf),2) if conf else None}


def tesseract_reader(lang, tessdata_dir=None):
    options=["--tessdata-dir",str(tessdata_dir)] if tessdata_dir else []
    langs = subprocess.check_output(["tesseract", *options, "--list-langs"], text=True).splitlines()
    if any(part not in langs for part in lang.split("+")):
        raise ValueError("Install local Tesseract language data: "+lang)

    def read(image, kind):
        pic = Image.fromarray(image)
        if pic.height < (65 if kind=="name" else 140):
            pic = pic.resize((pic.width*2,pic.height*2), Image.Resampling.LANCZOS)
        buf=io.BytesIO()
        pic.save(buf, format="PNG")
        out=subprocess.run(["tesseract","stdin","stdout",*options,"-l",lang,"--psm",
                            "7" if kind=="name" else "6","-c","tessedit_create_tsv=1"],
                           input=buf.getvalue(), capture_output=True, check=True,
                           env={**os.environ,"OMP_THREAD_LIMIT":"1"})
        if not out.stdout.startswith(b"level\tpage_num\t"):
            raise RuntimeError("Tesseract did not return TSV; verify OCR configuration")
        return parse_tesseract_tsv(out.stdout)
    return read


def detect(frames, pts, end, regions, reader, names, change_fraction=.003,
           motion_fraction=.015, min_conf=75):
    """Inspect every decoded frame, preserve every detected span, including blanks.
    No per-minute limit or fuzzy speaker replacement. Adjacent identical visual OCR
    spans are grouped with evidence references; a blank breaks the grouping.
    """
    if not (0 < change_fraction <= 1 and 0 < motion_fraction <= 1):
        raise ValueError("Change thresholds must be in (0,1]")
    spans, events, motion = [], [], []
    start, anchor, previous_motion, motion_start = 0, None, None, None
    last_frame = None

    def finish(i, stop):
        if anchor is None:
            return
        n, t = (reader(last_frame[k], k) for k in ("name","text"))
        flags=[]
        choices=names.get(normal(n["text"]),set())
        speaker_id=next(iter(choices)) if len(choices)==1 else None
        if t["text"] and not speaker_id: flags.append("speaker_unresolved")
        if t["text"] and (t["confidence"] is None or t["confidence"]<min_conf):
            flags.append("text_low_confidence")
        if t["text"] and (n["confidence"] is None or n["confidence"]<min_conf):
            flags.append("name_low_confidence")
        if i-start<2: flags.append("short_visual_span")
        status="text_candidate" if t["text"] else "blank_or_unreadable"
        if not t["text"]: flags.append("blank_or_unreadable")
        span={"id": f"span-{len(spans)+1:06}", "startFrame":start,"endFrameExclusive":i,
              "startSec":pts[start],"endSec":stop,
              "speakerOCR":n,"textOCR":t,"speakerId":speaker_id,
              "status":status,"reviewFlags":flags}
        spans.append(span)
        if not t["text"]:
            return
        prev=events[-1] if events else None
        if (prev and prev["spanIds"][-1]==spans[-2]["id"]
                and prev["speakerRaw"]==n["text"] and prev["textRaw"]==t["text"]):
            prev["spanIds"].append(span["id"])
            prev["endSec"]=stop
            prev["reviewFlags"]=sorted(set(prev["reviewFlags"]+flags+["adjacent_repeat_unresolved"]))
        elif (prev and prev["spanIds"][-1]==spans[-2]["id"]
              and prev["speakerRaw"]==n["text"] and speaker_id is not None
              and normal(t["text"]).startswith(normal(prev["textRaw"]))
              and len(normal(t["text"]))>len(normal(prev["textRaw"]))
              and pts[start]-prev["startSec"]<=1.0):
            # Possible typewriter progression. Keep all raw variants in visualSpans;
            # reviewer can separate turns if they were actually distinct.
            prev["spanIds"].append(span["id"])
            prev["textRaw"]=t["text"]
            prev["endSec"]=stop
            prev["reviewFlags"]=sorted(set(prev["reviewFlags"]+flags+["prefix_growth_needs_review"]))
        else:
            events.append({"id":f"turn-{len(events)+1:06}","type":"dialogue_candidate",
                           "startSec":pts[start],"endSec":stop,"speakerRaw":n["text"],
                           "speakerId":speaker_id,"textRaw":t["text"],"spanIds":[span["id"]],
                           "reviewFlags":flags.copy(),"verification":"unverified"})

    count=0
    for i, frame in enumerate(frames):
        if i>=len(pts): raise ValueError("More decoded frames than timestamps")
        count+=1
        current={k:crop(frame, regions[k]).copy() for k in ("name","text")}
        if anchor is None:
            anchor=current
        elif any(delta(current[k],anchor[k])>=change_fraction for k in current):
            finish(i,pts[i])
            start=i
            anchor=current
        last_frame=current
        if "motion" in regions:
            m=crop(frame,regions["motion"])
            changed=previous_motion is not None and delta(m,previous_motion)>=motion_fraction
            if changed and motion_start is None: motion_start=pts[i-1]
            if not changed and motion_start is not None:
                motion.append({"type":"visual_change_candidate","startSec":motion_start,
                               "endSec":pts[i],"description":None,"verification":"unverified"})
                motion_start=None
            previous_motion=m.copy()
    if count!=len(pts): raise ValueError(f"Decoded frames {count} != timestamps {len(pts)}")
    if count: finish(count,end)
    if motion_start is not None:
        motion.append({"type":"visual_change_candidate","startSec":motion_start,
                       "endSec":end,"description":None,"verification":"unverified"})
    return {"frameCount":count,"durationSeconds":end,"visualSpans":spans,
            "turns":events,"visualChangeCandidates":motion,"actions":[],
            "verification":"unverified","dialogueCompleteness":None}


def subtitle_runs(frames, pts, end, layout, reader, names):
    """Observe all frames, OCR a representative of each visible text run.

    Thresholds calibrated for a translucent dialogue panel with white speaker
    text and dark body text. Short/blank spans remain in the audit trail.
    A run with no clearing of the text cannot be assumed to be a single turn.
    """
    body=layout["body"]
    name=layout["name"]
    low,high=layout.get("inkCountRange",[96,15999])
    threshold=layout.get("inkThreshold",107)
    sample_every=layout.get("sampleEveryFrames",30)
    min_frames=layout.get("minVisibleFrames",12)
    if not (0<low<=high and 1<=sample_every and 1<=min_frames):
        raise ValueError("Invalid subtitle profile thresholds")
    spans,turns=[],[]
    recent=deque(maxlen=5)
    run_start=None
    previous_sample=None
    previous_count=None
    absent_start=0

    def absent(stop):
        nonlocal absent_start
        if stop>absent_start:
            spans.append({"id":f"span-{len(spans)+1:06}","startFrame":absent_start,
                          "endFrameExclusive":stop,"startSec":pts[absent_start],
                          "endSec":pts[stop] if stop<len(pts) else end,
                          "status":"blank_or_transition","reviewFlags":["unverified_coverage"]})

    def finish(stop, boundary):
        nonlocal run_start,absent_start
        if run_start is None:return
        # Prefer maximum revealed ink near the end, ties use the first sample.
        frame_idx,_,image=max(recent,key=lambda x:x[1])
        flags=["unverified_coverage"]
        if stop-run_start<min_frames:flags.append("short_visual_span")
        if boundary=="body_reset":flags.append("possible_body_reset")
        name_pixels=crop(image,name)
        n=reader(np.where(name_pixels>215,0,255).astype(np.uint8),"name")
        variants=[n]
        if len(names.get(normal(n["text"]),set()))!=1:
            # Retry alternate contrast on the same frame. Exact dictionary
            # candidates only; preserve all alternatives and flag for review.
            variants.extend(reader(np.where(name_pixels>q,0,255).astype(np.uint8),"name")
                            for q in (195,235))
        candidate_ids=set().union(*(names.get(normal(v["text"]),set()) for v in variants))
        sid=next(iter(candidate_ids)) if len(candidate_ids)==1 else None
        if len(variants)>1:flags.append("speaker_ocr_retry")
        if sid and not names.get(normal(n["text"]),set()):flags.append("speaker_alternate_candidate")
        t=reader(np.where(crop(image,layout.get("ocrBody",body))<122,0,255).astype(np.uint8),"text")
        if sid is None:flags.append("speaker_unresolved")
        if n["confidence"] is None or n["confidence"]<75:flags.append("name_low_confidence")
        if t["confidence"] is None or t["confidence"]<75:flags.append("text_low_confidence")
        span={"id":f"span-{len(spans)+1:06}","startFrame":run_start,
              "endFrameExclusive":stop,"sourceFrame":frame_idx,"startSec":pts[run_start],
              "endSec":pts[stop] if stop<len(pts) else end,"status":"text_candidate" if t["text"] else "unreadable",
              "speakerOCR":n,"speakerOCRAlternatives":variants[1:],"textOCR":t,"speakerId":sid,"reviewFlags":flags}
        spans.append(span)
        if t["text"]:
            turns.append({"id":f"turn-{len(turns)+1:06}","type":"dialogue_candidate",
                          "startSec":span["startSec"],"endSec":span["endSec"],
                          "sourceFrame":frame_idx,"speakerRaw":n["text"],"speakerId":sid,
                          "textRaw":t["text"],"spanIds":[span["id"]],"reviewFlags":flags.copy(),
                          "verification":"unverified"})
        run_start=None
        recent.clear()
        absent_start=stop

    count=0
    for i,frame in enumerate(frames):
        if i>=len(pts):raise ValueError("More decoded frames than timestamps")
        count+=1
        ink=crop(frame,body)<threshold
        amount=int(ink.sum())
        eligible=low<=amount<=high
        # Observe all frames for clearing. Periodic refreshes are only used to
        # pick a readable OCR representative, never to skip input frames.
        if not eligible:
            finish(i,"clear")
            previous_sample=None
            continue
        if run_start is None:
            absent(i)
            run_start=i
        # A large drop/replacement in body ink with the same non-blank panel
        # is kept as a separate candidate even if the panel did not clear.
        if previous_sample is not None:
            removed=int(np.count_nonzero(previous_sample & ~ink))
            if (removed>max(180,int(previous_count*.55)) and amount<previous_count*.7):
                finish(i,"body_reset")
                run_start=i
                previous_sample=None
        changed=(previous_sample is None or abs(amount-previous_count)>35 or
                 np.count_nonzero(ink^previous_sample)>95 or i%sample_every==0)
        if changed:
            recent.append((i,amount,frame.copy()))
            previous_sample=ink
            previous_count=amount
    if count!=len(pts):raise ValueError(f"Decoded frames {count} != timestamps {len(pts)}")
    finish(count,"end")
    absent(count)
    return {"frameCount":count,"durationSeconds":end,"visualSpans":spans,"turns":turns,
            "visualChangeCandidates":[],"actions":[],"verification":"unverified",
            "dialogueCompleteness":None,"detector":"subtitle_ink_runs"}


def classify_review_candidates(result, min_visible_seconds=.2):
    """Keep transition flashes as evidence but not as usable dialogue."""
    if min_visible_seconds <= 0:
        raise ValueError("Review threshold must be positive")
    for turn in result["turns"]:
        flash = turn["endSec"]-turn["startSec"] < min_visible_seconds
        turn["reviewOnly"] = flash
        if flash and "possible_transition" not in turn["reviewFlags"]:
            turn["reviewFlags"].append("possible_transition")
    result["reviewCounts"] = {
        "allCandidates":len(result["turns"]),
        "possibleTransitions":sum(t["reviewOnly"] for t in result["turns"]),
        "unverifiedDialogueCandidates":sum(not t["reviewOnly"] for t in result["turns"])}
    return result


def native_frame_alternatives(result, frames, layout, reader, names):
    """Re-read each representative frame at original crop resolution.
    All alternatives and the initial OCR remain intact. Agreement is not proof.
    Frames yield (sourceFrame, grayscale native-sized crop).
    """
    spans={s["sourceFrame"]:s for s in result["visualSpans"] if "sourceFrame" in s}
    turns={t["sourceFrame"]:t for t in result["turns"] if "sourceFrame" in t}
    dw,dh=layout["size"]
    _,_,cw,ch=layout["crop"]
    def scaled(rect):
        x,y,w,h=rect
        x0,y0=round(x*cw/dw),round(y*ch/dh)
        return [x0,y0,round((x+w)*cw/dw)-x0,round((y+h)*ch/dh)-y0]
    seen=set()
    for frame_id,img in frames:
        if frame_id not in spans or frame_id in seen:
            raise ValueError("Unexpected or duplicate refinement frame")
        seen.add(frame_id)
        span=spans[frame_id]; turn=turns.get(frame_id)
        if img.shape!=(ch,cw):raise ValueError("Native crop dimensions mismatch")
        body=crop(img,scaled(layout.get("ocrBody",layout["body"])))
        name=crop(img,scaled(layout["name"]))
        texts=[reader(np.where(body<q,0,255).astype(np.uint8),"text") for q in (112,132)]
        ns=[reader(np.where(name>q,0,255).astype(np.uint8),"name") for q in (205,230)]
        span["nativeTextOCRAlternatives"]=texts
        span["nativeSpeakerOCRAlternatives"]=ns
        initial=span["textOCR"]
        votes=Counter(normal(t["text"]) for t in [initial,*texts] if normal(t["text"]))
        # Select consensus only with two agreeing readings. Never invent text.
        preferred=None
        if votes:
            winner,count=votes.most_common(1)[0]
            if count>=2:
                preferred=next(t["text"] for t in [initial,*texts] if normal(t["text"])==winner)
        candidates=[span["speakerOCR"],*span.get("speakerOCRAlternatives",[]),*ns]
        ids=set().union(*(names.get(normal(v["text"]),set()) for v in candidates))
        resolved=next(iter(ids)) if len(ids)==1 else None
        span["refinedCandidate"]={"text":preferred,"speakerId":resolved,
                                   "status":"ocr_consensus_unverified" if preferred else "ocr_disagreement"}
        if turn is None and preferred:
            turn={"id":"recovered-"+span["id"],"type":"dialogue_candidate",
                  "startSec":span["startSec"],"endSec":span["endSec"],
                  "sourceFrame":frame_id,"speakerRaw":span["speakerOCR"]["text"],
                  "speakerId":span["speakerId"],"textRaw":initial["text"],"spanIds":[span["id"]],
                  "reviewFlags":["recovered_native_candidate","unverified_coverage"],
                  "verification":"unverified"}
            result["turns"].append(turn)
        if turn is not None:
            turn["refinedCandidate"]=span["refinedCandidate"].copy()
            if preferred is None or normal(preferred)!=normal(turn["textRaw"]):
                turn["reviewFlags"].append("native_text_differs_or_unresolved")
            if resolved!=turn["speakerId"]:turn["reviewFlags"].append("native_speaker_differs")
    if seen!=set(spans):raise ValueError("Missing native refinement frame")
    result["turns"].sort(key=lambda t:(t["startSec"],t["endSec"],t["id"]))
    classify_review_candidates(result)
    result["nativeRefinement"]={"frameCount":len(seen),"verification":"unverified"}
    return result


def native_frames(path, indices, layout):
    """Single sequential FFmpeg scan for exact frame indices, no seek approximation."""
    indices=sorted(set(indices))
    if not indices:return
    x,y,w,h=layout["crop"]
    select="+".join(f"eq(n,{i})" for i in indices)
    with tempfile.TemporaryFile() as err:
        proc=subprocess.Popen(["ffmpeg","-v","error","-threads","6","-noautorotate",
                               "-i",str(path),"-map","0:v:0","-an","-sn",
                               "-vf",f"select='{select}',crop={w}:{h}:{x}:{y},format=gray",
                               "-fps_mode","passthrough","-pix_fmt","gray","-f","rawvideo","-"],
                              stdout=subprocess.PIPE,stderr=err)
        try:
            for i in indices:
                data=proc.stdout.read(w*h)
                if len(data)!=w*h:raise ValueError("Truncated native refinement frame")
                yield i,np.frombuffer(data,np.uint8).reshape(h,w)
            if proc.stdout.read(1):raise ValueError("Unexpected extra refinement frame")
            if proc.wait():
                err.seek(0);raise RuntimeError(err.read().decode(errors="replace"))
        finally:
            if proc.poll() is None:proc.kill()
            proc.wait();proc.stdout.close()


def attach_audio(result, segments, source_kind="speech_only"):
    """Assign timed words once; coarse multi-turn segments remain unresolved.
    No audio text is copied to the result, and OCR text/speaker are never replaced.
    """
    if source_kind not in {"speech_only","mixed_recording"}:
        raise ValueError("Unknown audio source kind")
    turns=result["turns"]
    usable=[t for t in turns if not t.get("reviewOnly")]
    segments=sorted(segments,key=lambda s:(s["start"],s["end"]))
    assigned={t["id"]:[] for t in usable}
    ambiguous={t["id"]:set() for t in usable}
    unmatched=[]
    unmatched_units=[]
    def overlaps(seg):
        return [(t,max(0,min(seg["end"],t["endSec"])-max(seg["start"],t["startSec"]))) for t in usable
                if seg["start"]<t["endSec"] and seg["end"]>t["startSec"]]
    for i,seg in enumerate(segments):
        if not isinstance(seg.get("text"),str) or not seg["text"].strip():
            raise ValueError("Nonempty speech segment required")
        if not (0<=seg["start"]<seg["end"]<=result["durationSeconds"]+.05):
            raise ValueError("Speech timestamp outside recording")
        words=seg.get("words") or []
        units=words or [seg]
        found=False
        for j,unit in enumerate(units):
            if not isinstance(unit.get("text"),str) or not unit["text"].strip():
                raise ValueError("Nonempty audio word required")
            if not (seg["start"]-.05<=unit["start"]<unit["end"]<=seg["end"]+.05):
                raise ValueError("Word timestamp outside speech segment")
            hits=overlaps(unit)
            if not hits:
                unmatched_units.append({"segmentIndex":i,"unitIndex":j,"startSec":unit["start"],"endSec":unit["end"]})
                continue
            found=True
            # Do not duplicate a coarse segment or word crossing a turn boundary.
            if len(hits)>1:
                for t,_ in hits:ambiguous[t["id"]].add(i)
                continue
            t,_=hits[0]
            assigned[t["id"]].append((i,j,unit["text"]))
        if not found:
            unmatched.append({"segmentIndex":i,"startSec":seg["start"],"endSec":seg["end"],
                              "reason":"speech_without_visual_turn"})
    for t in turns:
        if t.get("reviewOnly"):
            t["audioComparison"]={"status":"transition_review","similarity":None,"segmentIndices":[]}
            continue
        hits=assigned[t["id"]]
        indices=sorted(set(i for i,_,_ in hits)|ambiguous[t["id"]])
        b=normal("".join(w for _,_,w in hits))
        a=normal(t["textRaw"])
        similarity=round(difflib.SequenceMatcher(None,a,b,autojunk=False).ratio(),3) if b else None
        refined=(t.get("refinedCandidate") or {}).get("text")
        refined_similarity=(round(difflib.SequenceMatcher(None,normal(refined),b,autojunk=False).ratio(),3)
                            if b and refined else None)
        status=("ambiguous_overlap" if ambiguous[t["id"]] else
                "no_overlap" if not hits else "candidate_agreement" if similarity==1 else "needs_review")
        t["audioComparison"]={"status":status,"similarity":similarity,
                              "refinedSimilarity":refined_similarity,"segmentIndices":indices}
    result["audioReview"]={"source":"independent_local_speech_segments",
                           "sourceKind":source_kind,"verification":"unverified",
                           "segmentCount":len(segments),"unmatched":unmatched,"unmatchedUnits":unmatched_units}

def attach_visual_review(result, review, source_hash, character_ids):
    """Add sampled frame observations without changing OCR or asserting identity.

    A visible label is not necessarily a canonical character name. Action sample
    times document what was seen, not exact motion onset or a hidden intention.
    """
    if review.get("sourceSha256") != source_hash:
        raise ValueError("Visual review belongs to a different recording")
    by_id = {t["id"]: t for t in result["turns"]}
    checked = []
    seen = set()
    for item in review.get("observations", []):
        oid = item["id"]
        if not oid or oid in seen:
            raise ValueError("Duplicate visual observation")
        seen.add(oid)
        turn = by_id.get(item["turnId"])
        if turn is None:
            raise ValueError("Visual observation references an unknown turn")
        times = item["sampleTimes"]
        if not times or any(not turn["startSec"] <= t <= turn["endSec"] for t in times):
            raise ValueError("Visual observation samples outside the referenced turn")
        if times != sorted(set(times)):
            raise ValueError("Visual observation samples must be unique and ordered")
        kind = item["kind"]
        if kind not in {"screen_label", "visible_action"}:
            raise ValueError("Unsupported visual observation type")
        candidate = item.get("characterCandidateId")
        if candidate is not None and candidate not in character_ids:
            raise ValueError("Unknown character candidate")
        if kind == "screen_label" and not str(item.get("screenLabel", "")).strip():
            raise ValueError("Observed screen label required")
        if kind == "visible_action" and not str(item.get("description", "")).strip():
            raise ValueError("Observed action description required")
        record = {k: item[k] for k in ("id", "turnId", "sampleTimes", "kind")}
        for key in ("screenLabel", "characterCandidateId", "description", "note"):
            if key in item:
                record[key] = item[key]
        record.update(basis="sampled_video_frames", verification="frame_observed_candidate")
        checked.append(record)
    result["visualReview"] = {"sourceSha256": source_hash, "scope": "sampled_frames_only",
                              "observations": checked}
    result["actions"] = [o for o in checked if o["kind"] == "visible_action"]
    return result


def attach_frame_text_review(result, review, source_hash, names):
    """Record independent, source-bound reading of a representative frame.

    A reading validates only the sampled frame, not all dialogue or a video's
    coverage. Preserve original OCR alternatives and audio comparisons.
    """
    if review.get("sourceSha256") != source_hash:
        raise ValueError("Text review belongs to a different recording")
    turns = {t["id"]: t for t in result["turns"]}
    checked = []
    seen = set()
    states = {"frame_read_candidate", "punctuation_unresolved", "partial_frame",
              "transition_only", "unreadable"}
    for row in review.get("observations", []):
        tid = row["turnId"]
        t = turns.get(tid)
        if t is None or tid in seen:
            raise ValueError("Unknown or duplicate text review turn")
        seen.add(tid)
        if row["sourceFrame"] != t.get("sourceFrame") or not t["startSec"] <= row["originalSec"] <= t["endSec"]:
            raise ValueError("Text review source frame/time mismatch")
        status = row["status"]
        if status not in states:
            raise ValueError("Unknown text review status")
        observed = row.get("textObserved")
        if status == "frame_read_candidate":
            if not isinstance(observed, str) or not observed.strip():
                raise ValueError("Readable text required")
        elif observed is not None:
            raise ValueError("Unresolved review must not assert exact text")
        label = row.get("screenLabel")
        if label is not None and not isinstance(label, str):
            raise ValueError("Invalid observed label")
        speaker = row.get("speakerId")
        if speaker is not None and (not label or names.get(normal(label), set()) != {speaker}):
            raise ValueError("Observed label does not uniquely identify speaker")
        text = normal(observed) if observed else None
        alt = (t.get("refinedCandidate") or {}).get("text")
        entry = {k:row[k] for k in ("turnId","sourceFrame","originalSec","status")}
        for k in ("textObserved","screenLabel","speakerId","note"):
            if k in row:entry[k] = row[k]
        entry.update(basis="independent_sampled_frame_read",
                     initialMatches=(normal(t["textRaw"])==text) if text else None,
                     refinedMatches=(normal(alt)==text) if text and alt else None,
                     speakerMatches=(t["speakerId"]==speaker) if speaker else None)
        checked.append(entry)
    checked.sort(key=lambda row:row["originalSec"])
    readable = [row for row in checked if row["status"]=="frame_read_candidate"]
    result["frameTextReview"] = {"sourceSha256":source_hash,"scope":"representative_frames_only",
                                "observations":checked,"reviewedCount":len(checked),
                                "readableCount":len(readable),
                                "initialMatches":sum(row["initialMatches"] is True for row in readable),
                                "refinedMatches":sum(row["refinedMatches"] is True for row in readable),
                                "speakerMatches":sum(row["speakerMatches"] is True for row in checked),
                                "dialogueCompleteness":None}
    return result


def local_whisper(audio_path, model_path, device):
    # Model must already exist on disk. No runtime downloads.
    if not Path(model_path).is_dir(): raise ValueError("Local Whisper model directory required")
    from faster_whisper import WhisperModel
    model=WhisperModel(str(Path(model_path).resolve()), device=device,
                       compute_type="float16" if device=="cuda" else "int8",local_files_only=True,
                       cpu_threads=min(6,os.cpu_count() or 1))
    # Decode through FFmpeg rather than PyAV (version-dependent open() options).
    # The supplied speech track must use the same zero-based timebase as video.
    samples=subprocess.check_output(["ffmpeg","-v","error","-i",str(audio_path),
                                     "-map","0:a:0","-vn","-ac","1","-ar","16000",
                                     "-f","f32le","-"])
    pcm=np.frombuffer(samples,dtype="<f4").copy()
    segments,_=model.transcribe(pcm,language="ja",vad_filter=True,
                               condition_on_previous_text=False,word_timestamps=True)
    return [{"start":s.start,"end":s.end,"text":s.text,
             "words":[{"start":w.start,"end":w.end,"text":w.word} for w in (s.words or [])
                      if w.end>w.start and w.word.strip()]} for s in segments if s.text.strip()]


def audit(result, baseline):
    """Reference turns must be independently hand checked across the whole video.
    One-to-one ordered comparison; exact raw text and ID separate from detection.
    """
    turns=result["turns"]
    if not baseline or any(not(0<=b["startSec"]<b["endSec"]<=result["durationSeconds"]+.05) for b in baseline):
        raise ValueError("Nonempty timed reference turns required")
    if any(a["startSec"]>b["startSec"] for a,b in zip(baseline,baseline[1:])):
        raise ValueError("Reference must be ordered")
    pairs=[]
    # Global ordered alignment maximizes temporal overlap before counting exact text.
    m,n=len(baseline),len(turns)
    scores=np.zeros((m+1,n+1), dtype=float)
    choice=np.zeros((m+1,n+1), dtype=np.uint8)
    for i,b in enumerate(baseline,1):
        for j,t in enumerate(turns,1):
            ov=max(0,min(b["endSec"],t["endSec"])-max(b["startSec"],t["startSec"]))
            denom=max(b["endSec"],t["endSec"])-min(b["startSec"],t["startSec"])
            candidates=[scores[i-1,j],scores[i,j-1],scores[i-1,j-1]+(1+ov/denom if ov else -1)]
            k=int(np.argmax(candidates))
            scores[i,j]=candidates[k];choice[i,j]=k
    i,j=m,n
    while i and j:
        k=choice[i,j]
        if k==2:
            pairs.append((i-1,j-1));i-=1;j-=1
        elif k==0:i-=1
        else:j-=1
    pairs.reverse()
    match_b={a for a,_ in pairs};match_t={b for _,b in pairs}
    return {"referenceCount":m,"detectedCount":n,"matchedByTime":len(pairs),
            "missingReferenceIndices":[i for i in range(m) if i not in match_b],
            "extraTurnIds":[t["id"] for i,t in enumerate(turns) if i not in match_t],
            "textMismatchTurnIds":[turns[j]["id"] for i,j in pairs
                     if normal(baseline[i]["textRaw"])!=normal(turns[j]["textRaw"])],
            "speakerMismatchTurnIds":[turns[j]["id"] for i,j in pairs
                     if not baseline[i].get("speakerId") or baseline[i]["speakerId"]!=turns[j]["speakerId"]],
            "detectionRecall":round(len(pairs)/m,4),"detectionPrecision":round(len(pairs)/n,4) if n else 0}


def sha256(path):
    h=hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda:f.read(1024*1024),b""): h.update(chunk)
    return h.hexdigest()


def load_visual_checkpoint(path, source_hash, config, lang):
    """Use only an exact-source, exact-config private checkpoint."""
    result=json.loads(Path(path).read_text(encoding="utf-8"))
    if (result.get("schemaVersion")!=1 or result.get("pilotVideoId")!=PILOT or
            result.get("sourceSha256")!=source_hash or result.get("config")!=config or
            result.get("ocrLanguage")!=lang):
        raise ValueError("Visual checkpoint source/config/language mismatch")
    if (not isinstance(result.get("frameCount"),int) or result["frameCount"]<=0 or
            not result.get("visualSpans") or not isinstance(result.get("turns"),list)):
        raise ValueError("Invalid visual checkpoint")
    cursor=0
    for span in result["visualSpans"]:
        if span["startFrame"]!=cursor or span["endFrameExclusive"]<=cursor:
            raise ValueError("Checkpoint visual span coverage mismatch")
        cursor=span["endFrameExclusive"]
    if cursor!=result["frameCount"]:raise ValueError("Checkpoint frame count mismatch")
    return result


def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("video",type=Path);ap.add_argument("--config",required=True,type=Path)
    ap.add_argument("--out",required=True,type=Path)
    ap.add_argument("--lang",default="jpn")
    ap.add_argument("--tessdata-dir",type=Path)
    ap.add_argument("--characters",type=Path,default=Path(__file__).resolve().parents[1]/"fukuoka-trip-deploy/commu/characters.json")
    ap.add_argument("--audio-json",type=Path,help="Independent speech-only timestamp segments")
    ap.add_argument("--speech-audio",type=Path,help="Speech-only local audio, same timebase as video")
    ap.add_argument("--whisper-model",type=Path)
    ap.add_argument("--device",choices=["cpu","cuda"],default="cuda")
    ap.add_argument("--audio-source-kind",choices=["speech_only","mixed_recording"],default="speech_only")
    ap.add_argument("--reference",type=Path)
    ap.add_argument("--visual-review-json",type=Path,help="Private source-hash-bound sampled frame observations")
    ap.add_argument("--frame-text-review-json",type=Path,help="Independent readings of representative frames")
    ap.add_argument("--refine-ocr",action="store_true",help="Re-read representative native resolution frames")
    ap.add_argument("--resume-visual-json",type=Path,help="Reuse a private exact-source OCR checkpoint")
    args=ap.parse_args()
    if not args.video.is_file(): ap.error("Local recording required")
    if (args.speech_audio is None)!=(args.whisper_model is None) or (args.audio_json and args.speech_audio):
        ap.error("Use --audio-json OR both --speech-audio and --whisper-model")
    out=args.out.resolve()
    repo=Path(__file__).resolve().parents[1]
    if out.is_relative_to(repo) or out.exists():
        ap.error("Use a new private output file outside this repository")
    cfg=json.loads(args.config.read_text(encoding="utf-8"))
    regions=cfg["regions"]
    if set(regions)-{"name","text","motion"} or not {"name","text"}<=set(regions): ap.error("name and text regions required")
    names=exact_names(json.loads(args.characters.read_text(encoding="utf-8")))
    for label, sid in cfg.get("speakerLabels",{}).items():
        if not label.strip() or not sid:ap.error("Invalid speaker label mapping")
        names.setdefault(normal(label),set()).add(sid)
    subtitle=cfg.get("subtitleProfile")
    source_hash=sha256(args.video)
    if args.resume_visual_json:
        result=load_visual_checkpoint(args.resume_visual_json,source_hash,cfg,args.lang)
    else:
        reader=tesseract_reader(args.lang,args.tessdata_dir)
        width,height,pts,end=probe(args.video)
        for r in regions.values(): validate_rect(r,width,height)
        decode_width,decode_height=width,height
        filters=[]
        if subtitle:
            box=subtitle["crop"]
            validate_rect(box,width,height)
            decode_width,decode_height=subtitle["size"]
            if min(decode_width,decode_height)<=0:ap.error("Invalid subtitle size")
            filters=["-vf",f"crop={box[2]}:{box[3]}:{box[0]}:{box[1]},scale={decode_width}:{decode_height},format=gray"]
            for key in ("name","body","ocrBody"):
                if key in subtitle:validate_rect(subtitle[key],decode_width,decode_height)
        # Raw output with no frame-rate conversion. Verify decoded count against PTS.
        with tempfile.TemporaryFile() as err:
            proc=subprocess.Popen(["ffmpeg","-v","error","-threads","6","-noautorotate","-i",str(args.video),
                                   "-map","0:v:0","-an","-sn","-fps_mode","passthrough",
                                   *filters,"-pix_fmt","gray","-f","rawvideo","-"],stdout=subprocess.PIPE,stderr=err)
            def frames():
                while True:
                    data=proc.stdout.read(decode_width*decode_height)
                    if not data:break
                    if len(data)!=decode_width*decode_height:raise ValueError("Truncated decoded frame")
                    yield np.frombuffer(data,np.uint8).reshape(decode_height,decode_width)
            try:
                result=(subtitle_runs(frames(),pts,end,subtitle,reader,names) if subtitle else
                        detect(frames(),pts,end,regions,reader,names,
                               cfg.get("changeFraction",.003),cfg.get("motionFraction",.015)))
                if proc.wait(): 
                    err.seek(0);raise RuntimeError(err.read().decode(errors="replace"))
            finally:
                if proc.poll() is None:proc.kill()
                proc.wait();proc.stdout.close()
    classify_review_candidates(result)
    if args.refine_ocr and not result.get("nativeRefinement"):
        if not subtitle:ap.error("--refine-ocr requires subtitleProfile")
        reader=tesseract_reader(args.lang,args.tessdata_dir)
        # Refinement may recover new candidates, so earlier derived audio/reference
        # comparisons cannot be reused without explicit revalidation.
        result.pop("audioReview",None);result.pop("referenceAudit",None)
        for turn in result["turns"]:turn.pop("audioComparison",None)
        indices=[s["sourceFrame"] for s in result["visualSpans"] if "sourceFrame" in s]
        native_frame_alternatives(result,native_frames(args.video,indices,subtitle),subtitle,reader,names)
    if args.audio_json:
        attach_audio(result,json.loads(args.audio_json.read_text(encoding="utf-8")),args.audio_source_kind)
    elif args.speech_audio:
        attach_audio(result,local_whisper(args.speech_audio,args.whisper_model,args.device),args.audio_source_kind)
    if args.reference:
        result["referenceAudit"]=audit(result,json.loads(args.reference.read_text(encoding="utf-8")))
    if args.visual_review_json:
        attach_visual_review(result,json.loads(args.visual_review_json.read_text(encoding="utf-8")),source_hash,set().union(*names.values()))
    if args.frame_text_review_json:
        attach_frame_text_review(result,json.loads(args.frame_text_review_json.read_text(encoding="utf-8")),source_hash,names)
    result.update(schemaVersion=1,pilotVideoId=PILOT,sourceSha256=source_hash,
                  config=cfg,ocrLanguage=args.lang)
    out.parent.mkdir(parents=True,exist_ok=True)
    with out.open("x",encoding="utf-8") as f: json.dump(result,f,ensure_ascii=False,indent=2)
    print(f"{result['frameCount']} frames, {len(result['turns'])} candidate turns; completeness UNVERIFIED")


if __name__=="__main__":
    main()
