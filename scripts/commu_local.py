"""Local-only candidate dialogue boundaries for synced Drive or local recordings."""
import argparse
import json
import subprocess
from pathlib import Path
import cv2
import numpy as np


def crop(frame,roi):
    h,w=frame.shape[:2]
    x,y,r,b=roi
    return frame[int(y*h):int(b*h),int(x*w):int(r*w)]


def signature(image):
    grey=cv2.cvtColor(cv2.resize(image,(512,96)),cv2.COLOR_BGR2GRAY)
    # Preserve dark strokes on the light dialogue panel, ignoring slow shading.
    return cv2.subtract(cv2.GaussianBlur(grey,(15,15),0),grey)>29


def overlap(a,b):
    # New letters from a typewriter animation should preserve existing strokes.
    return np.count_nonzero(a & b)/max(1,np.count_nonzero(a))


def segments(samples):
    prior=None
    pending=None
    start=None
    last=None
    for t,mask in samples:
        if mask.sum()<85:
            if prior is not None and t-last>=0.75:
                yield start,last
                prior=start=pending=None
            continue
        if prior is None:
            start=t
        elif overlap(prior,mask)<0.54:
            if pending is None or overlap(pending[1],mask)<0.54:
                pending=(t,mask)
                continue
            yield start,last
            start=pending[0]
        prior=mask
        pending=None
        last=t
    if start is not None:
        yield start,last


def read_text(image, mode=7):
    grey=cv2.cvtColor(image,cv2.COLOR_BGR2GRAY)
    _,buf=cv2.imencode('.png',cv2.resize(grey,None,fx=2,fy=2))
    p=subprocess.run(['tesseract','stdin','stdout','-l','jpn','--psm',str(mode)],
                     input=buf.tobytes(),capture_output=True,timeout=15,check=True)
    return ''.join(p.stdout.decode().split())

def read_name(image):
    return read_text(image)[:50]


def scan(path,roi,limit,name_roi=None,ocr_text=False):
    if ocr_text and not name_roi:raise ValueError("本文OCRには名前欄の指定も必要です")
    cap=cv2.VideoCapture(str(path))
    fps=cap.get(cv2.CAP_PROP_FPS)
    if not cap.isOpened() or not fps>0:raise ValueError('動画を開けません')
    def samples():
        n=0
        while cap.grab():
            pos=n;n+=1
            if pos%max(1,round(fps/4)):continue
            ok,f=cap.retrieve()
            if not ok:raise ValueError('映像の読み取りに失敗しました')
            t=cap.get(cv2.CAP_PROP_POS_MSEC)/1000
            if not t>0:t=pos/fps
            if limit and t>=limit:break
            yield round(t,3),signature(crop(f,roi))
    try:
        spans=list(segments(samples()))
        rows=[]
        for a,b in spans:
            row={'startSec':a,'sampleSec':b,'speakerScreenLabel':'','reviewHold':'local_visual_candidate'}
            if name_roi:
                cap.set(cv2.CAP_PROP_POS_MSEC,b*1000)
                ok,f=cap.read()
                if ok:
                    row['speakerScreenLabel']=read_name(crop(f,name_roi))
                    if ocr_text:row['privateText']=read_text(crop(f,roi),6)
            rows.append(row)
        return {'schemaVersion':1,'source':'local_video','status':'needs_review',
                'dialogueRegion':roi,'nameRegion':name_roi,'privateTextIncluded':ocr_text,'candidates':rows}
    finally:cap.release()


def region(s):
    x,y,r,b=map(float,s.split(','))
    if not (0<=x<r<=1 and 0<=y<b<=1):raise ValueError('範囲は左,上,右,下を0〜1で指定')
    return x,y,r,b


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('video',type=Path)
    p.add_argument('--region',type=region,help='left,top,right,bottom as fractions')
    p.add_argument('--name-region',type=region)
    p.add_argument('--seconds',type=float,default=120)
    p.add_argument('--ocr-text',action='store_true',help='PRIVATE output only; do not commit raw OCR')
    p.add_argument('--out',type=Path,required=True)
    a=p.parse_args()
    if not a.video.is_file() or a.seconds<0 or a.out.exists():p.error('入力、秒数、出力先の重複を確認してください')
    if not a.region:
        cap=cv2.VideoCapture(str(a.video));cap.set(cv2.CAP_PROP_POS_MSEC,8000)
        ok,frame=cap.read();cap.release()
        if not ok:p.error('8秒地点を表示できません。--region を指定してください')
        h,w=frame.shape[:2];scale=min(1,1200/w,780/h)
        view=cv2.resize(frame,None,fx=scale,fy=scale);h,w=view.shape[:2]
        x,y,r,b=cv2.selectROI('Select dialogue text only - Enter to confirm',view,False)
        cv2.destroyAllWindows()
        if not r or not b:p.error('範囲が未選択です')
        a.region=(x/w,y/h,(x+r)/w,(y+b)/h)
    if a.ocr_text and (not a.name_region or 'fukuoka-trip-deploy' in a.out.resolve().parts):p.error('本文OCRは名前欄の指定と公開フォルダ外の保存先が必要です')
    report=scan(a.video,a.region,a.seconds,a.name_region,a.ocr_text)
    with a.out.open('x',encoding='utf8') as f:json.dump(report,f,ensure_ascii=False,indent=2)
    print(len(report['candidates']),'件の切り替わり候補')
