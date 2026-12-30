"""Apply explicitly checked private OCR row corrections without overwriting cache."""
import copy
from commu_ingest import stable, get_people
from commu_knowledge import norm

def apply_review(root,scan,review,source_digest,player_label=None):
    if review.get("schemaVersion")!=1 or review.get("sourceSha256")!=source_digest or review.get("ocrDigest")!=stable(scan):
        raise ValueError("Review belongs to a different recording/OCR version")
    people=get_people(root)
    names={}
    for p in people.values():
        for alias in [p["name"],*p.get("aliases",[])]:
            names.setdefault(norm(alias),set()).add(p["id"])
    if player_label and "producer" in people:names.setdefault(norm(player_label),set()).add("producer")
    result=copy.deepcopy(scan)
    seen=set()
    for item in review.get("rows",[]):
        i=item["index"]
        if type(i) is not int or not 0<=i<len(result["candidates"]) or i in seen:raise ValueError("Invalid/duplicate review index")
        seen.add(i);row=result["candidates"][i]
        if item.get("rowDigest")!=stable(scan["candidates"][i]):raise ValueError("Review row no longer matches")
        if item["action"]=="pending":continue
        if item["action"]=="exclude":
            row.update(excluded=True,requiresReview=True,reviewHold="excluded_by_review")
        elif item["action"]=="confirm":
            text=item.get("privateText",row.get("privateText"))
            label=item.get("speakerScreenLabel",row.get("speakerScreenLabel"))
            who=names.get(norm(label),set())
            if not isinstance(text,str) or not text.strip() or len(who)!=1:raise ValueError("Review requires actual text and known speaker")
            row.update(privateText=text,speakerScreenLabel=label,speakerId=next(iter(who)),requiresReview=False,
                       reviewHold="screen_checked",excluded=False,flags=[])
        else:raise ValueError("Invalid review action")
    return result

def template(scan,source_digest):
    return {"schemaVersion":1,"sourceSha256":source_digest,"ocrDigest":stable(scan),
            "rows":[{"index":i,"rowDigest":stable(r),"action":"pending","speakerScreenLabel":r.get("speakerScreenLabel",""),
                     "privateText":r.get("privateText","")} for i,r in enumerate(scan["candidates"]) if r.get("requiresReview") or not r.get("speakerId")]}
