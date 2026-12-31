#!/usr/bin/env python3
"""Detect likely already-registered recordings using duration and screen turn timing.
A match is a review hold, not proof of identity or permission to merge.
"""
import argparse
import json
from pathlib import Path


def possible_duplicates(scan, duration, root):
    rows = sorted(scan["candidates"], key=lambda r: r["startSec"])
    matches = []
    for f in (Path(root) / "episodes").glob("*.json"):
        episode = json.loads(f.read_text(encoding="utf-8"))
        for rec in [episode.get("recording"), *episode.get("additionalRecordings", [])]:
            if not rec or abs(rec.get("durationSeconds", -1000) - duration) > 1.5:
                continue
            turns = rec.get("turns", [])
            if len(turns) < 10 or not rows:
                continue
            j = matched = named = conflicts = 0
            for t in turns:
                start, end = t["startSec"], t["endSec"]
                while j < len(rows) and rows[j]["startSec"] < start - 1:
                    j += 1
                k = j
                candidates = []
                while k < len(rows) and rows[k]["startSec"] <= start + 1:
                    row = rows[k]
                    if abs(row["sampleSec"] - end) <= 1.5:
                        candidates.append(k)
                    k += 1
                if not candidates:
                    continue
                k = min(candidates, key=lambda i: abs(rows[i]["startSec"]-start)+abs(rows[i]["sampleSec"]-end))
                row = rows[k]
                j = k+1
                matched += 1
                if row.get("speakerId"):
                    if row["speakerId"] == t.get("speakerId"):
                        named += 1
                    else:
                        conflicts += 1
            if matched >= .9*len(turns) and matched >= .8*len(rows) and named >= .7*len(turns) and not conflicts:
                matches.append({"episodeId":episode["id"],"recordingId":rec["id"],"matchedTurns":matched,
                                "existingTurns":len(turns),"ocrCandidates":len(rows),"matchingSpeakers":named,
                                "status":"possible_duplicate_hold"})
    return matches


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("scan",type=Path)
    p.add_argument("--duration",type=float,required=True)
    p.add_argument("--root",type=Path,required=True)
    a = p.parse_args()
    print(json.dumps(possible_duplicates(json.loads(a.scan.read_text(encoding="utf8")),a.duration,a.root),ensure_ascii=False))


if __name__ == "__main__":
    main()
