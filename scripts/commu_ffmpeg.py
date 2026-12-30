"""Headless, local screen OCR of a portrait recording, with no external API."""
import argparse, io, json, math, os, subprocess
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageFilter, ImageOps
from commu_reconcile import recognize, reconcile, key

def mask(img, size):
    small=img.resize(size)
    a=np.asarray(small,dtype=np.int16)
    b=np.asarray(small.filter(ImageFilter.GaussianBlur(2)),dtype=np.int16)
    return b-a>27

def overlap(a,b):
    return np.count_nonzero(a&b)/max(1,np.count_nonzero(a))

def track_span(spans,t,label,step):
    # Store runs of equal frame classification, not individual frames.
    if spans and spans[-1]["kind"]==label and abs(spans[-1]["endSec"]-t)<.002:
        spans[-1]["endSec"]=round(t+step,3)
    else:
        spans.append({"startSec":t,"endSec":round(t+step,3),"kind":label})

def uncovered(spans,samples,fps):
    # A body-like mask is only a visual cue; no inference of actual speech.
    # Compare all body-bearing sampled frames against extracted row intervals.
    out=[];j=0
    for span in spans:
        if span["kind"]=="no_body_signal":continue
        for i in range(round((span["endSec"]-span["startSec"])*fps)):
            t=round(span["startSec"]+i/fps,3)
            while j<len(samples) and samples[j][1]<t-.001:j+=1
            if j==len(samples) or samples[j][0]>t+.001:
                track_span(out,t,span["kind"],1/fps)
    return out

def scan(video, fps=4, start=0, end=None, audit=None, recovery=False):
    if not 1<=fps<=12 or not math.isfinite(start) or start<0 or (end is not None and (not math.isfinite(end) or end<=start)):raise ValueError("Invalid scan window")
    # Both regions are relative to the portrait display; no identity or dialogue assumptions.
    meta=json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height','-of','json',str(video)]))['streams'][0]
    w,h=meta['width'],meta['height']
    x,y=int(w*.055)//2*2,int(h*.710)//2*2
    cw,ch=int(w*.89)//2*2,int(h*.175)//2*2
    cmd=['ffmpeg','-v','error','-threads','2']
    if start:cmd+=['-ss',str(start)]
    cmd+=['-i',str(video)]
    if end is not None:cmd+=['-t',str(end-start)]
    cmd+=['-an','-vf',f'fps={fps},crop={cw}:{ch}:{x}:{y},format=gray','-f','rawvideo','-']
    proc=subprocess.Popen(cmd,stdout=subprocess.PIPE)
    samples=[]; prev=None; current=None; pending=None
    def box(im,a,b,c,d):return im.crop((int(cw*a),int(ch*b),int(cw*c),int(ch*d)))
    try:
        i=0
        while True:
            raw=proc.stdout.read(cw*ch)
            if len(raw)!=cw*ch:break
            im=Image.frombytes('L',(cw,ch),raw)
            name=box(im,.025,.005,.37,.18)
            body=box(im,.045,.30,.97,.96)
            m=mask(body,(512,96)); n=mask(name,(256,40))
            t=round(start+i/fps,3);i+=1
            if audit is not None:
                track_span(audit,t,"no_body_signal" if m.sum()<65 else "body_without_name" if n.sum()<12 else "body_and_name",1/fps)
            if m.sum()<65 or (not recovery and n.sum()<12):
                if current and t-current[1]>=.75:
                    samples.append(current);current=prev=pending=None
                continue
            name_changed=False
            if prev is not None:
                if recovery and (prev[1].sum()<12 or n.sum()<12):
                    name_changed=(prev[1].sum()<12)!=(n.sum()<12)
                else:
                    name_changed=min(overlap(prev[1],n),overlap(n,prev[1]))<.63
            changed=prev is not None and (overlap(prev[0],m)<.54 or name_changed)
            if changed:
                if pending is None or overlap(pending[1],m)<.54:
                    pending=(t,m,n,name,body);continue
                samples.append(current)
                current=(pending[0],t,name,body)
            elif current is None:current=(t,t,name,body)
            else:current=(current[0],t,name,body)
            prev=(m,n);pending=None
        if current:samples.append(current)
        # A last, very short changed panel used to disappear at EOF. Only keep it
        # in the targeted recovery pass; it must remain a review candidate.
        if recovery and pending:
            t,_,_,n,b=pending
            samples.append((t,t,n,b))
    finally:
        proc.stdout.close()
        if proc.wait()!=0:raise RuntimeError('FFmpeg decode failed')
    return samples

def ocr(sample):
    a,b,name,body=sample
    def opts(im,psm):
        enhanced=ImageOps.autocontrast(im)
        a=np.asarray(im,dtype=np.int16)
        b=np.asarray(im.filter(ImageFilter.GaussianBlur(8)),dtype=np.int16)
        dark=Image.fromarray(np.where(b-a>24,0,255).astype('uint8'))
        light=Image.fromarray(np.where(a-b>24,0,255).astype('uint8'))
        variants=[im,enhanced,dark,light] if psm==7 else [im,enhanced,dark]
        result=[]
        for v in variants:
            buf=io.BytesIO();v.save(buf,format='PNG')
            result.append(recognize(os.environ.get('COMMU_TESSERACT','tesseract'),buf.getvalue(),psm))
        return result
    return dict(startSec=a,sampleSec=b,nameOptions=opts(name,7),bodyOptions=opts(body,6))

def recovery_windows(gaps,start,end,max_windows=24,max_seconds=120):
    """Only rescan intervals containing previously uncovered glyph signals.
    Limit runtime; leave any remaining intervals explicit rather than claiming success.
    """
    merged=[]
    for g in gaps:
        a=max(start,g["startSec"]);b=min(end,g["endSec"]) if end is not None else g["endSec"]
        if b<=a:continue
        if merged and a<=merged[-1][1]+.001:merged[-1]=(merged[-1][0],max(merged[-1][1],b))
        else:merged.append((a,b))
    selected=[];deferred=[];used=0
    for a,b in merged:
        length=b-a
        if len(selected)>=max_windows or used+length>max_seconds:
            deferred.append({"startSec":a,"endSec":b})
        else:
            selected.append({"startSec":a,"endSec":b});used+=length
    return selected,deferred

def recover_samples(video,primary,gaps,start,end,fps):
    chosen,deferred=recovery_windows(gaps,start,end)
    recovered=[];failures=[]
    for span in chosen:
        a,b=span["startSec"],span["endSec"]
        try:
            recovered.extend(scan(video,max(8,fps),a,b,recovery=True))
        except (OSError,RuntimeError,subprocess.SubprocessError) as exc:
            failures.append({**span,"errorType":type(exc).__name__})
    merged=sorted([*[(x,False) for x in primary],*[(x,True) for x in recovered]],key=lambda x:(x[0][0],x[0][1]))
    return merged,{"attempted":chosen,"deferred":deferred,"failures":failures,"recoveredCandidates":len(recovered)}

def tesseract_ready():
    try:
        r=subprocess.run([os.environ.get("COMMU_TESSERACT","tesseract"),"--list-langs"],capture_output=True,text=True,timeout=10,check=True)
        return "jpn" in r.stdout.splitlines()
    except (OSError,subprocess.SubprocessError):
        return False

def mark_tesseract(row):
    flags=row.setdefault("flags",[])
    if not row.get("speakerId") and "check_label" not in flags:flags.append("check_label")
    if not row.get("privateText") and "blank" not in flags:flags.append("blank")
    row["requiresReview"]=bool(flags)
    if flags:row["reviewHold"]="needs_screen_review"

def supplement_flagged(rows,samples,people,limit=24):
    """An independent Japanese OCR pass only for flagged primary candidates.
    Never substitute guessed names or overwrite an existing reading.
    """
    pending=[i for i,r in enumerate(rows) if r.get("requiresReview")]
    if not pending:return {"status":"not_needed","checked":0,"deferred":0}
    if not tesseract_ready():return {"status":"unavailable","checked":0,"deferred":len(pending)}
    checked=0;failed=0
    for i in pending[:limit]:
        r=rows[i]
        try:
            alt=ocr(samples[i]);reconcile([alt],people);mark_tesseract(alt)
        except (OSError,subprocess.SubprocessError):
            failed+=1;continue
        checked+=1
        agrees=bool(r.get("privateText") and key(r["privateText"])==key(alt["privateText"]) and r.get("speakerId") and r["speakerId"]==alt["speakerId"])
        r["secondaryOcr"]={"backend":"tesseract","privateText":alt["privateText"],"speakerId":alt["speakerId"],"speakerScreenLabel":alt["speakerScreenLabel"],"flags":alt["flags"],"agrees":agrees}
        # A blank primary can gain a candidate text, but still requires review.
        if not r.get("privateText") and alt["privateText"]:
            r["privateText"]=alt["privateText"];r["flags"].append("secondary_text_candidate")
        if agrees and not alt["requiresReview"] and set(r.get("flags",[]))=={"low_confidence"}:
            r["flags"]=[];r["requiresReview"]=False;r["reviewHold"]="dual_ocr_candidate"
    return {"status":"partial" if failed or len(pending)>limit else "checked","checked":checked,"failed":failed,"deferred":max(0,len(pending)-limit)}

def scan_report(video,fps=4,backend_name='rapid',player_label=None,model=None,frames=None,review_dir=None,people=None,start=0,end=None):
    spans=[]
    primary=scan(video,fps,start,end,audit=spans)
    gaps=uncovered(spans,primary,fps)
    merged,recovery_report=recover_samples(video,primary,gaps,start,end,fps)
    samples=[sample for sample,_ in merged]
    if frames:
        frames.mkdir(parents=True,exist_ok=True)
        for i,(_a,_b,n,b) in enumerate(samples):
            im=Image.new('L',(b.width,n.height+b.height),255);im.paste(n);im.paste(b,(0,n.height));im.save(frames/f'{i:03d}.png')
    os.environ.setdefault('OMP_THREAD_LIMIT','1')
    if people is None:
        here=Path(__file__).resolve().parent
        db=next((p for p in (here/'characters.json',here.parent/'fukuoka-trip-deploy/commu/characters.json') if p.is_file()),None)
        if db is None:raise FileNotFoundError('characters.json missing')
        people=json.loads(db.read_text(encoding='utf8'))['characters']
    if player_label:
        for person in people:
            if person['id']=='producer':person.setdefault('aliases',[]).append(player_label)
    if backend_name=='rapid':
        from commu_rapid import ScreenOCR
        engine=ScreenOCR(model)
        rows=[engine.row(start,end,np.asarray(n),np.asarray(b),people) for start,end,n,b in samples]
        backend={'name':'rapid','modelSha256':engine.model_digest}
    else:
        with ThreadPoolExecutor(max_workers=2) as pool:rows=list(pool.map(ocr,samples))
        reconcile(rows,people)
        for row in rows:mark_tesseract(row)
        backend={'name':'tesseract'}
    for row,(_,recovered) in zip(rows,merged):
        if recovered:
            row.setdefault("flags",[]).append("recovered_uncovered_interval")
            row["requiresReview"]=True;row["reviewHold"]="needs_screen_review"
    secondary=supplement_flagged(rows,samples,people) if backend_name=="rapid" else {"status":"not_needed","checked":0}
    data=dict(schemaVersion=1,source='local_video',status='needs_review',privateTextIncluded=True,candidates=rows,backend=backend,
              reviewCount=sum(bool(r.get('requiresReview')) for r in rows),window={"startSec":start,"endSec":end},visualAudit={"fps":fps,"spans":spans,"uncoveredBodySignals":gaps,"recovery":recovery_report,"secondaryOcr":secondary,"status":"candidate_only"})
    if review_dir:
        review_dir.mkdir(parents=True,exist_ok=True)
        for i,((start,end,n,b),r) in enumerate(zip(samples,rows)):
            if not r.get('requiresReview') and r.get('speakerId'):continue
            im=Image.new('L',(b.width,n.height+b.height),255);im.paste(n);im.paste(b,(0,n.height))
            im.save(review_dir/f'{i:04d}-{start:.2f}s.png')
    return data

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('video',type=Path);p.add_argument('out',type=Path)
    p.add_argument('--fps',type=int,default=4);p.add_argument('--frames',type=Path)
    p.add_argument('--start',type=float,default=0);p.add_argument('--end',type=float)
    p.add_argument('--backend',choices=['rapid','tesseract'],default='rapid')
    p.add_argument('--player-label')
    p.add_argument('--model',type=Path,help='Optional compatible local PP-OCRv6 medium model')
    p.add_argument('--review-dir',type=Path,help='Private crops for flagged turns only')
    p.add_argument('--transcript',action='store_true',help='Write private TXT/CSV alongside JSON')
    a=p.parse_args()
    if a.out.exists() or 'fukuoka-trip-deploy' in a.out.resolve().parts:p.error('Private output only, no overwrite')
    for dest in (a.frames,a.review_dir):
        if dest and 'fukuoka-trip-deploy' in dest.resolve().parts:p.error('Private crops must stay outside publication directory')
    if a.transcript and any(a.out.with_suffix(ext).exists() for ext in ('.txt','.csv','.json')):p.error('Transcript already exists')
    data=scan_report(a.video,a.fps,a.backend,a.player_label,a.model,a.frames,a.review_dir,start=a.start,end=a.end)
    rows=data['candidates']
    a.out.parent.mkdir(parents=True,exist_ok=True)
    if a.transcript:
        from commu_local import export_transcript
        export_transcript(data,a.out)
    else:a.out.write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
    print(f"{len(rows)} candidates; {data['reviewCount']} flagged; candidate results only")
if __name__=='__main__':main()
