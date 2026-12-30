"""Offline Japanese OCR of isolated game name and dialogue regions.
The default model is bundled with RapidOCR 3.10.1; no runtime download.
Recognition candidates are never treated as exhaustive or manually verified.
"""
from pathlib import Path
import hashlib
import numpy as np
from commu_reconcile import key, compact

MODEL_HASH="6f327246b50388f3c176ae304bd95767ea6dc0c9ae92153ef8cbe210b3c14884"

def tight_crop(a,m,padding=5):
    yy,xx=np.where(m)
    if not len(yy):return None
    return a[max(0,yy.min()-padding):yy.max()+padding+1,
             max(0,xx.min()-padding):xx.max()+padding+1]

def body_lines(body):
    # Dark glyphs in a light dialogue panel. Do not OCR the changing scene.
    mask=body<125
    active=np.flatnonzero(mask.sum(axis=1)>3)
    for band in np.split(active,np.where(np.diff(active)>6)[0]+1):
        if len(band)<12:continue
        z=body[max(0,band.min()-4):band.max()+5]
        crop=tight_crop(z,z<125)
        if crop is not None:yield crop

def name_crop(name):
    # Nameplate may use white or dark lettering.
    dark=(name<100).sum()>max(20,name.size*.002)
    m=name<100 if dark else name>225
    crop=tight_crop(name,m)
    return None if crop is None else crop if dark else 255-crop

def pick(primary,alternate):
    # Keep primary on close calls; never invent spelling or drop a line.
    if not primary['text']:return alternate
    if not alternate['text']:return primary
    if key(primary['text'])==key(alternate['text']):return primary
    a,b=primary['confidence'],alternate['confidence']
    if b>a+0.07 and .85<=len(key(alternate['text']))/max(1,len(key(primary['text'])))<=1.15:
        return alternate
    return primary

class ScreenOCR:
    def __init__(self,model=None):
        import rapidocr
        from rapidocr import RapidOCR,LangRec,ModelType
        p=Path(model) if model else Path(rapidocr.__file__).parent/'models'/'PP-OCRv6_rec_small.onnx'
        if not p.is_file():raise FileNotFoundError("Local OCR model missing; install the pinned requirements")
        self.model_digest=hashlib.sha256(p.read_bytes()).hexdigest()
        if model is None and self.model_digest!=MODEL_HASH:raise ValueError("Unexpected bundled OCR model")
        params={'Rec.lang_type':LangRec.JAPAN,'Rec.model_path':str(p),
                'Global.use_det':False,'Global.use_cls':False,'Global.use_preprocess_img':False,
                'Global.log_level':'error','EngineConfig.onnxruntime.intra_op_num_threads':2,
                'EngineConfig.onnxruntime.inter_op_num_threads':1}
        # A separately supplied compatible medium model is optional.
        if model:params['Rec.model_type']=ModelType.MEDIUM
        self.engine=RapidOCR(params=params)
    def rec(self,a):
        if a is None or not a.size:return dict(text='',confidence=0.0)
        r=self.engine(np.repeat(a[:,:,None],3,axis=2),use_det=False,use_cls=False,use_rec=True)
        return dict(text=compact(r.txts[0]),confidence=float(r.scores[0])) if r.txts else dict(text='',confidence=0.0)
    def variants(self,a):
        if a is None:return [dict(text='',confidence=0.0)]
        primary=self.rec(a)
        # Independent crop variant, not a second API call.
        alternate=self.rec(np.pad(a,((3,3),(3,3)),constant_values=255))
        return [primary,alternate]
    def row(self,start,end,name,body,people):
        labels={}
        for p in people:
            for n in [p['name'],*p.get('aliases',[])]:
                labels.setdefault(key(n),set()).add(p['id'])
        names=self.variants(name_crop(name))
        identified={next(iter(labels[key(v['text'])])) for v in names if len(labels.get(key(v['text']),()))==1}
        # An unrecognized variant or a disagreement remains reviewable.
        speaker=next(iter(identified)) if len(identified)==1 else None
        label=next((v['text'] for v in names if speaker and speaker in labels.get(key(v['text']),())),names[0]['text'])
        options=[self.variants(z) for z in body_lines(body)]
        chosen=[pick(*o) for o in options]
        text='\n'.join(x['text'] for x in chosen)
        flags=[]
        if not speaker or any(key(v['text'])!=key(label) for v in names):flags.append('check_label')
        if not options or not text or any(not v['text'] for v in chosen):flags.append('blank')
        if any(key(a['text'])!=key(b['text']) for a,b in options):flags.append('variants')
        if any(v['confidence']<.98 for v in chosen):flags.append('low_confidence')
        return dict(startSec=start,sampleSec=end,speakerId=speaker,speakerScreenLabel=label,
                    privateText=text,nameOptions=names,lineOptions=options,flags=flags,
                    requiresReview=bool(flags),reviewHold='needs_screen_review' if flags else 'local_visual_candidate')
