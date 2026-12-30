"""Score a private, manually checked screen transcript against OCR candidates.
Use ordered frame sample times, never contents, to pair rows. Emits counts only.
"""
import argparse,json
from pathlib import Path
from commu_reconcile import key

def distance(a,b):
    row=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        new=[i]
        for j,y in enumerate(b,1):new.append(min(row[j]+1,new[-1]+1,row[j-1]+(x!=y)))
        row=new
    return row[-1]

def evaluate(reference,candidates,tolerance=.5):
    matches=[];used=set();missing=[]
    for i,t in enumerate(reference):
        options=[(abs(t['startSec']-r['startSec']),j,r) for j,r in enumerate(candidates) if j not in used and abs(t['startSec']-r['startSec'])<=tolerance]
        if not options:missing.append(i);continue
        _,j,r=min(options,key=lambda o:(o[0],o[1]));used.add(j);matches.append((i,j,t,r))
    visual=lambda s:key(s).replace('〜','~')
    return dict(referenceCount=len(reference),matchedCount=len(matches),unmatchedReferenceCount=len(missing),
                extraCandidateCount=len(candidates)-len(used),ordered=all(a[1]<b[1] for a,b in zip(matches,matches[1:])),
                speakerMatches=sum(t['speakerId']==r.get('speakerId') for _,_,t,r in matches),
                exactBodyMatches=sum(key(t['text'])==key(r.get('privateText')) for _,_,t,r in matches),
                visualBodyMatches=sum(visual(t['text'])==visual(r.get('privateText')) for _,_,t,r in matches),
                characterErrors=sum(distance(key(t['text']),key(r.get('privateText'))) for _,_,t,r in matches),
                referenceCharacters=sum(len(key(t['text'])) for _,_,t,r in matches),
                flaggedCount=sum(bool(r.get('requiresReview')) for _,_,t,r in matches),
                unflaggedVisualMismatchCount=sum(not r.get('requiresReview') and (t['speakerId']!=r.get('speakerId') or visual(t['text'])!=visual(r.get('privateText'))) for _,_,t,r in matches))

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('reference',type=Path);p.add_argument('ocr',type=Path);a=p.parse_args()
    print(json.dumps(evaluate(json.loads(a.reference.read_text(encoding='utf8'))['turns'],
                              json.loads(a.ocr.read_text(encoding='utf8'))['candidates']),ensure_ascii=False,indent=2))
