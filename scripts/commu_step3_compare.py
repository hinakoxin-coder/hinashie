#!/usr/bin/env python3
"""Offline, monotone timing alignment. Private benchmark is an external input, never a repo asset."""
import argparse
import json
from functools import lru_cache
from pathlib import Path


def compare(reference, pilot):
    # Compare only successfully returned windows. Partial recovery must not
    # count untouched time as a model omission, or pass on a tiny subset.
    scopes=sorted((w["startSec"],w["endSec"]) for w in pilot["windows"].values())
    all_refs=reference["reference"]["turns"]
    refs=[r for r in all_refs if any(a<=r["startSec"]<b for a,b in scopes)]
    observed=[e for w in pilot["windows"].values() for e in w["evidence"]
              if e.get("dialogueStart",e.get("speechKind")!="action")]
    observed.sort(key=lambda e:(e["startSec"],e["endSec"]))
    # Timing-only alignment: never choose a match to make speaker agreement look better.
    # A six-second tolerance is a diagnostic aid, not a semantic correctness criterion.
    @lru_cache(None)
    def align(i,j):
        if i==len(refs) or j==len(observed):return (0,0,())
        a,b=refs[i],observed[j]
        options=[align(i+1,j),align(i,j+1)]
        delta=abs(a["startSec"]-b["startSec"])
        if delta<=6:
            n,c,pairs=align(i+1,j+1)
            options.append((n+1,c-delta,((i,j),)+pairs))
        return max(options,key=lambda x:x[:2])
    _,_,pairs=align(0,0)
    used_ref={i for i,j in pairs};used_obs={j for i,j in pairs}
    def normal(s):return "".join((s or "").split())
    matched=[]
    for i,j in pairs:
        a,b=refs[i],observed[j]
        # Same raw screen label, not an inferred character identity.
        label=b.get("speakerScreenLabel","")
        matched.append({"referenceId":a["id"],"observedIndex":j,
                        "startDelta":round(b["startSec"]-a["startSec"],2),
                        "screenLabelAgreement":bool(label) and normal(label)==normal(a["screenLabel"]),
                        "speakerUnconfirmed":b.get("speakerBasis")!="screen_label"})
    return {"comparedWindows":scopes,"referenceOutsideComparedWindows":len(all_refs)-len(refs),"referenceCount":len(refs),"observedCount":len(observed),"timingMatched":len(pairs),
            "screenLabelAgreements":sum(x["screenLabelAgreement"] for x in matched),
            "speakerUnconfirmed":sum(x["speakerUnconfirmed"] for x in matched),
            "unmatchedReferenceIds":[a["id"] for i,a in enumerate(refs) if i not in used_ref],
            "unmatchedObservedIndices":[j for j in range(len(observed)) if j not in used_obs],
            "matches":matched,"pilotStatus":pilot["status"],
            "semanticReview":"required: timing/label alignment is not meaning accuracy or final clearance"}

if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("reference",type=Path);p.add_argument("pilot",type=Path)
    a=p.parse_args()
    print(json.dumps(compare(json.loads(a.reference.read_text()),json.loads(a.pilot.read_text())),ensure_ascii=False,indent=2))
