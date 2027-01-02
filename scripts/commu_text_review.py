"""Independent Japanese OCR review of user-provided split gameplay video.
Only candidates already marked for review are decoded. No generative rewriting.
"""
import argparse,collections,glob,json,os,re,subprocess,unicodedata,random,io
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageOps
import numpy as np
from scipy.ndimage import gaussian_filter

def norm(s):
    return re.sub(r'\s+','',unicodedata.normalize('NFKC',s))

def index(checkpoint,prefix="misuzu",split_seconds=900):
    lookup=collections.defaultdict(list)
    for p in sorted(Path(checkpoint).glob(prefix+'_*.json')):
        part=int(re.search(re.escape(prefix)+r'_(\d+)',p.name)[1])
        for i,c in enumerate(json.loads(p.read_text())['candidates']):
            lookup[(int(c['startSec']+part*split_seconds),norm(c['privateText']))].append((part,c,p.stem+':'+str(i)))
    return lookup

def frame(video,part,sec,prefix="misuzu"):
    b=subprocess.check_output(['ffmpeg','-v','error','-threads','1','-ss',str(sec),'-i',str(Path(video)/f'{prefix}_{part:03d}.mp4'),'-frames:v','1','-vf','crop=500:170:390:550','-pix_fmt','rgb24','-f','rawvideo','-'],stderr=subprocess.DEVNULL)
    return Image.frombytes('RGB',(500,170),b)

def preprocess(im,variant):
    # Text box on 1280x720 recordings; remove nameplate above.
    p=im.crop((52,88,451,165)).convert('L')
    ar=np.array(p,dtype=np.float32)
    if variant=='adaptive':
        bg=gaussian_filter(ar,4)
        a=np.clip(255-(bg-ar-5)*7,0,255).astype(np.uint8)
        p=Image.fromarray(a)
    else:
        p=ImageOps.autocontrast(p,cutoff=1)
    p=p.resize((p.width*3,p.height*3),Image.Resampling.LANCZOS)
    return ImageOps.expand(p,border=12,fill=255)

def ocr(im,tessdata,variant):
    p=preprocess(im,variant); buf=io.BytesIO();p.save(buf,format='PNG')
    env=dict(os.environ,OMP_THREAD_LIMIT='1')
    r=subprocess.run(['tesseract','stdin','stdout','--tessdata-dir',str(tessdata),'-l','jpn','--psm','6','--oem','1'],input=buf.getvalue(),capture_output=True,env=env,timeout=15)
    if r.returncode: raise RuntimeError(r.stderr.decode(errors='replace')[:200])
    return r.stdout.decode().strip()

def process(t,lookup,args):
    matches=lookup[(t['sec'],norm(t['text']))]
    if len(matches)!=1:return dict(rec=t['rec'],id=t['id'],sec=t['sec'],error='nonunique_checkpoint')
    part,c,key=matches[0]
    res=dict(rec=t['rec'],id=t['id'],sec=t['sec'],key=key,part=part,sample=c['sampleSec'],splitSeconds=args.split_seconds,flags=c['flags'],existing=t['text'],rapid=c['lineOptions'],secondary=c.get('secondaryOcr'))
    try:
        im=frame(args.video,part,c['sampleSec'],args.prefix)
        res['tess']={v:ocr(im,args.tessdata,v) for v in ('adaptive','gray')}
    except Exception as ex:res['error']=str(ex)
    return res

def main():
    p=argparse.ArgumentParser();p.add_argument('--checkpoint',required=True);p.add_argument('--video',required=True);p.add_argument('--tessdata',required=True);p.add_argument('--held-glob',required=True);p.add_argument('--output',required=True);p.add_argument('--sample',type=int);p.add_argument('--jobs',type=int,default=6);p.add_argument('--prefix',default='misuzu');p.add_argument('--split-seconds',type=int,default=900);args=p.parse_args()
    held=[t for f in sorted(glob.glob(args.held_glob)) for t in json.loads(Path(f).read_text())];lookup=index(args.checkpoint,args.prefix,args.split_seconds)
    if args.sample:random.Random(71).shuffle(held);held=held[:args.sample]
    path=Path(args.output);previous={}
    if path.exists():
        for l in path.read_text().splitlines():
            r=json.loads(l);previous[(r['rec'],r['id'])]=r
    todo=[t for t in held if (t['rec'],t['id']) not in previous]
    with ThreadPoolExecutor(max_workers=args.jobs) as pool,path.open('a') as f:
        for i,r in enumerate(pool.map(lambda t:process(t,lookup,args),todo),1):
            f.write(json.dumps(r,ensure_ascii=False)+'\n');f.flush()
            if i%25==0 or i==len(todo):print(i,'/',len(todo),flush=True)
    print('complete',len(held),flush=True)
if __name__=='__main__':main()
