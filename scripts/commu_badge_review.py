"""Conservative speaker matching from recorded nameplate glyphs.

This is a layout-specific, local second pass over an OCR checkpoint. It does
not infer speech text or mark a recording as fully reviewed. A held-out
validation set is evaluated before any proposed changes are emitted.
"""
import argparse, collections, json, random, re, subprocess, unicodedata
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor, as_completed
import numpy as np
from scipy.ndimage import gaussian_filter
from PIL import Image, ImageDraw

W,H=500,170
# fixed canvas 1280x720, dialog region x390..890 / y550..720
ROI=(45,45,214,66)
CONFUSABLE={"プロデューサ-":"プロデューサー","手毯":"手毬","憐羽":"燐羽"}
ROLES={"あさり先生":"asari","十王社長":"label:十王社長","学園長":"label:学園長","撫子":"label:撫子","一同":"label:一同","やさしい声":"label:やさしい声","極月学園の生徒":"label:極月学園の生徒","特別講師":"label:特別講師"}
def feature(im):
    p=np.asarray(im.crop(ROI).convert("L"),dtype=np.float32)
    p=np.maximum(np.abs(p-gaussian_filter(p,1.7))-5,0)
    energy=float(np.linalg.norm(p))
    return (p.flatten()/max(energy,1)).astype(np.float32),energy

def extract(part, time, key):
    data=subprocess.run(["ffmpeg","-v","error","-threads","1","-ss",str(time),"-i",str(part),"-frames:v","1","-vf","crop=500:170:390:550","-pix_fmt","rgb24","-f","rawvideo","-"],capture_output=True,check=True).stdout
    if len(data)!=W*H*3:raise ValueError(f"Invalid decoded frame {part} {time}: {len(data)}")
    im=Image.frombytes("RGB",(W,H),data)
    v,e=feature(im)
    return key,v,e,im

def anchor(c):
    name=c.get("speakerScreenLabel") or ""
    opts=c.get("nameOptions",[])
    if len(opts)<2 or any(o.get("text")!=name or o.get("confidence",0)<.93 for o in opts):return None
    if c.get("speakerId") and "check_label" not in c.get("flags",[]):return c["speakerId"]
    return ROLES.get(name)

def body_agrees(c):
    rows=c.get("lineOptions",[])
    norm=lambda s:re.sub(r"\s+","",unicodedata.normalize("NFKC",s))
    return (set(c.get("flags",[]))=={"check_label"} and bool(rows)
        and all(len(row)>=2 and len({o["text"] for o in row})==1
                and min(o["confidence"] for o in row)>=.95 for row in rows)
        and norm("".join(row[0]["text"] for row in rows))==norm(c["privateText"]))

def classify(vector,energy,templates,*,exclude=None,threshold=.88,margin=.12):
    if energy<100 or not templates:return None,0.,0.
    scores=collections.defaultdict(list)
    for key,role,v in templates:
        if key==exclude:continue
        scores[role].append(float(v@vector))
    # Require at least two independent same-role exemplars. Second-highest
    # within each role protects against a single anomalous template.
    ranks=sorted([(role,sorted(s,reverse=True)[1]) for role,s in scores.items() if len(s)>=2],key=lambda a:-a[1])
    if not ranks:return None,0.,0.
    role,best=ranks[0]
    delta=best-(ranks[1][1] if len(ranks)>1 else 0.)
    return (role if best>=threshold and delta>=margin else None),best,delta

def main():
    p=argparse.ArgumentParser();p.add_argument("--checkpoint",type=Path,required=True);p.add_argument("--episode",type=Path,required=True);p.add_argument("--video-dir",type=Path,required=True);p.add_argument("--output",type=Path,required=True);p.add_argument("--jobs",type=int,default=6);p.add_argument("--anchors",type=Path);p.add_argument("--prefix",default="misuzu");p.add_argument("--split-seconds",type=int,default=900);a=p.parse_args()
    d=json.loads(a.episode.read_text()); manual=json.loads(a.anchors.read_text()) if a.anchors else {}; lookup=collections.defaultdict(list); pool=collections.defaultdict(list); all_candidates=[]
    for path in sorted(a.checkpoint.glob(a.prefix+"_*.json")):
        part=int(re.search(re.escape(a.prefix)+r"_(\d+)",path.name)[1])
        for i,c in enumerate(json.loads(path.read_text())["candidates"]):
            k=f"{path.stem}:{i}"; item=(part,k,c);all_candidates.append(item)
            lookup[(int(c["startSec"]+part*a.split_seconds),c["privateText"])].append(item)
            role=manual.get(k) or anchor(c)
            if role:pool[role].append(item)
    random.seed(45);train={};hold={};target={};pending={};tasks={}
    def add(item):
        part,key,c=item;tasks[key]=(part,c["sampleSec"],key)
    for role,items in pool.items():
        # Keep train and holdout disjoint. Spread across distinct times.
        random.shuffle(items); n=min(8,max(2,len(items)//2))
        for item in items[:n]:train[item[1]]=role;add(item)
        for item in items[n:n+8]:hold[item[1]]=role;add(item)
    for r in d["additionalRecordings"]:
        if r.get("coverageStatus") == "screen_rows_reviewed":continue
        for t in r["turns"]:
            if t.get("speakerId") or t.get("speakerLabel"):continue
            matches=lookup.get((t["startSec"],t["text"]),[])
            if len(matches)!=1:continue
            item=matches[0];part,key,c=item
            target[key]=(r["id"],t["id"],t["startSec"],c.get("speakerScreenLabel"),body_agrees(c));add(item)
        for t in r.get("reextract",r.get("ocrAudit",{}).get("reextract",[])):
            # Match the timestamp only for explicitly quarantined blank-primary
            # secondary candidates, not other valid dialogue at the same second.
            matches=[it for it in all_candidates if int(it[0]*a.split_seconds+it[2]["startSec"])==t["startSec"] and "blank" in it[2]["flags"] and it[2].get("secondaryOcr",{}).get("agrees") is False and it[2].get("privateText")]
            if len(matches)==1:
                item=matches[0];part,key,c=item;pending[key]=(r["id"],t["id"],t["startSec"]);add(item)
    # Decode only required frames; never scan the entire video again.
    vals={}
    with ThreadPoolExecutor(max_workers=a.jobs) as e:
        futures={e.submit(extract,a.video_dir/f"{a.prefix}_{part:03d}.mp4",time,key):key for part,time,key in tasks.values()}
        for i,f in enumerate(as_completed(futures),1):
            try:k,v,en,im=f.result();vals[k]=(v,en,im)
            except Exception as ex:print("decode failed",futures[f],str(ex)[:90],flush=True)
            if i%75==0:print(f"{i}/{len(futures)} frames",flush=True)
    templates=[(k,role,vals[k][0]) for k,role in train.items() if k in vals and vals[k][1]>=100]
    outcomes=collections.Counter();errors=[]
    for k,role in hold.items():
        if k not in vals:continue
        v,en,_=vals[k];found,s,g=classify(v,en,templates)
        outcomes["correct" if found==role else "abstained" if found is None else "wrong"]+=1
        if found and found!=role:errors.append((role,found,round(s,3),round(g,3)))
    res=[];unresolved=[]
    for k,(rid,tid,sec,old,body_ok) in target.items():
        if k not in vals:continue
        v,en,im=vals[k];found,s,g=classify(v,en,templates,exclude=k)
        if k in manual:found=manual[k];s=1.;g=1.
        if found:res.append(dict(recording=rid,id=tid,startSec=sec,role=found,score=round(s,4),margin=round(g,4),oldLabel=old,bodyAgreement=body_ok,method="screen_anchor" if k in manual else "nameplate_match",sampleSec=tasks[k][1],part=tasks[k][0]))
        else:unresolved.append((k,rid,tid,sec,old))
    # Contact sheets are only for remaining review candidates, including prior
    # quarantined rows. Do not store them in the public project.
    sheets=a.output.parent/"sheets";sheets.mkdir(exist_ok=True)
    for name,rows in [("pending",[(k,*v,"") for k,v in pending.items() if k in vals]),("unmatched",unresolved)]:
        for j in range(0,len(rows),24):
            chunk=rows[j:j+24];out=Image.new("RGB",(1000,188*((len(chunk)+1)//2)),"white");draw=ImageDraw.Draw(out)
            for i,(k,rid,tid,sec,old) in enumerate(chunk):
                x=i%2*500;y=i//2*188;out.paste(vals[k][2],(x,y));draw.text((x,y+171),f"{rid} {tid} {sec} {k}",fill="black")
            out.save(sheets/f"{name}-{j//24:02}.jpg",quality=90)
    a.output.write_text(json.dumps({"holdout":dict(outcomes),"holdoutErrors":errors,"targets":len(target),"decoded":len(vals),"results":res,"unresolved":[dict(key=k,recording=rid,id=tid,startSec=sec,oldLabel=old) for k,rid,tid,sec,old in unresolved],"pending":pending},ensure_ascii=False,indent=2))
    print("holdout",dict(outcomes),"target",len(target),"accepted",len(res),collections.Counter(x["role"] for x in res),flush=True)
if __name__=="__main__":main()
