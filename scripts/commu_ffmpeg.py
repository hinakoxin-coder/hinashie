"""Headless, local screen OCR of a portrait recording, with no external API."""
import argparse, io, json, os, subprocess
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageFilter, ImageOps
from commu_reconcile import recognize, reconcile

def mask(img, size):
    small=img.resize(size)
    a=np.asarray(small,dtype=np.int16)
    b=np.asarray(small.filter(ImageFilter.GaussianBlur(2)),dtype=np.int16)
    return b-a>27

def overlap(a,b):
    return np.count_nonzero(a&b)/max(1,np.count_nonzero(a))

def scan(video, fps=4):
    # Both regions are relative to the portrait display; no identity or dialogue assumptions.
    meta=json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height','-of','json',str(video)]))['streams'][0]
    w,h=meta['width'],meta['height']
    x,y=int(w*.055)//2*2,int(h*.710)//2*2
    cw,ch=int(w*.89)//2*2,int(h*.175)//2*2
    cmd=['ffmpeg','-v','error','-threads','2','-i',str(video),'-an','-vf',f'fps={fps},crop={cw}:{ch}:{x}:{y},format=gray','-f','rawvideo','-']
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
            t=i/fps;i+=1
            if m.sum()<65 or n.sum()<12:
                if current and t-current[1]>=.75:
                    samples.append(current);current=prev=pending=None
                continue
            changed=prev is not None and (overlap(prev[0],m)<.54 or min(overlap(prev[1],n),overlap(n,prev[1]))<.63)
            if changed:
                if pending is None or overlap(pending[1],m)<.54:
                    pending=(t,m,n,name,body);continue
                samples.append(current)
                current=(pending[0],t,name,body)
            elif current is None:current=(t,t,name,body)
            else:current=(current[0],t,name,body)
            prev=(m,n);pending=None
        if current:samples.append(current)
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

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('video',type=Path);p.add_argument('out',type=Path)
    p.add_argument('--fps',type=int,default=4);p.add_argument('--frames',type=Path)
    a=p.parse_args()
    if a.out.exists() or 'fukuoka-trip-deploy' in a.out.resolve().parts:p.error('Private output only, no overwrite')
    samples=scan(a.video,a.fps)
    print('Spans:',len(samples),flush=True)
    if a.frames:
        a.frames.mkdir(parents=True,exist_ok=True)
        for i,(start,end,n,b) in enumerate(samples):
            im=Image.new('L',(b.width,n.height+b.height),255);im.paste(n);im.paste(b,(0,n.height));im.save(a.frames/f'{i:03d}.png')
    os.environ.setdefault('OMP_THREAD_LIMIT','1')
    with ThreadPoolExecutor(max_workers=2) as pool:rows=list(pool.map(ocr,samples))
    people=json.loads((Path(__file__).resolve().parents[1]/'fukuoka-trip-deploy/commu/characters.json').read_text(encoding='utf8'))['characters']
    data=dict(schemaVersion=1,source='local_video',status='needs_review',privateTextIncluded=True,candidates=reconcile(rows,people))
    a.out.write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
if __name__=='__main__':main()
