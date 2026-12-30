"""Private local dialogue OCR. No Gemini, Ollama, network or transcription API."""
import argparse
import csv
import json
import os
import re
import shutil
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
    return cv2.subtract(cv2.GaussianBlur(grey,(15,15),0),grey)>29


def name_signature(image):
    grey=cv2.cvtColor(cv2.resize(image,(256,64)),cv2.COLOR_BGR2GRAY)
    return cv2.absdiff(cv2.GaussianBlur(grey,(11,11),0),grey)>30


def overlap(a,b):
    return np.count_nonzero(a & b)/max(1,np.count_nonzero(a))


def name_changed(a,b):
    if a is None or b is None or min(a.sum(),b.sum())<45:return False
    return min(overlap(a,b),overlap(b,a))<0.82


def segments(samples):
    prior=prior_name=pending=start=last=None
    for sample in samples:
        t,mask=sample[:2]
        name=sample[2] if len(sample)>2 else None
        if mask.sum()<85:
            if prior is not None and t-last>=0.75:
                yield start,last
                prior=prior_name=start=pending=None
            continue
        if prior is None:start=t
        elif overlap(prior,mask)<0.54 or name_changed(prior_name,name):
            if pending is None or overlap(pending[1],mask)<0.54 or name_changed(pending[2],name):
                pending=(t,mask,name)
                continue
            yield start,last
            start=pending[0]
        prior=mask
        prior_name=name
        pending=None
        last=t
    if start is not None:yield start,last


def tesseract_exe():
    locations=[os.environ.get("COMMU_TESSERACT"),shutil.which("tesseract"),
               str(Path(os.environ.get("ProgramFiles","C:/Program Files"))/"Tesseract-OCR"/"tesseract.exe")]
    for p in locations:
        if p and Path(p).is_file():return p
    raise RuntimeError("Tesseract not installed or not on PATH")


def check_ocr():
    p=subprocess.run([tesseract_exe(),"--list-langs"],capture_output=True,text=True,timeout=15,check=True)
    if "jpn" not in p.stdout.splitlines():raise RuntimeError("Japanese OCR data (jpn.traineddata) missing")


def read_options(image,mode):
    from commu_reconcile import recognize
    grey=cv2.cvtColor(image,cv2.COLOR_BGR2GRAY)
    variants=[grey,cv2.threshold(grey,0,255,cv2.THRESH_BINARY+cv2.THRESH_OTSU)[1],
              cv2.resize(grey,None,fx=1.6,fy=1.6,interpolation=cv2.INTER_CUBIC)]
    return [recognize(tesseract_exe(),cv2.imencode('.png',v)[1].tobytes(),mode) for v in variants]


def read_text(image,mode=7):
    from commu_reconcile import select
    return select(read_options(image,mode))[0]


def read_name(image):
    return ''.join(read_text(image).split())[:50]


def scan(path,roi,limit,name_roi=None,ocr_text=False,backend="tesseract",player_label=None):
    if ocr_text and not name_roi:raise ValueError("本文OCRには名前欄の指定も必要です")
    if name_roi and (backend=="tesseract" or not ocr_text):check_ocr()
    directory=Path(__file__).resolve().parent
    db=next((x for x in [directory/'characters.json',directory.parent/'fukuoka-trip-deploy/commu/characters.json'] if x.is_file()),None)
    people=json.loads(db.read_text(encoding='utf8'))['characters'] if db else []
    if player_label:
        for person in people:
            if person['id']=='producer':person.setdefault('aliases',[]).append(player_label)
    engine=None
    if ocr_text and backend=="rapid":
        from commu_rapid import ScreenOCR
        engine=ScreenOCR()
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
            yield round(t,3),signature(crop(f,roi)),name_signature(crop(f,name_roi)) if name_roi else None
    try:
        spans=list(segments(samples()))
        rows=[]
        for a,b in spans:
            row={'startSec':a,'sampleSec':b,'speakerScreenLabel':'','reviewHold':'local_visual_candidate'}
            if name_roi:
                cap.set(cv2.CAP_PROP_POS_MSEC,b*1000)
                ok,f=cap.read()
                if ok:
                    if engine:
                        row=engine.row(a,b,cv2.cvtColor(crop(f,name_roi),cv2.COLOR_BGR2GRAY),cv2.cvtColor(crop(f,roi),cv2.COLOR_BGR2GRAY),people)
                    elif ocr_text:
                        row['nameOptions']=read_options(crop(f,name_roi),7)
                        row['bodyOptions']=read_options(crop(f,roi),6)
                    else:row['speakerScreenLabel']=read_name(crop(f,name_roi))
                else:row['reviewHold']='frame_unreadable'
                if not ocr_text and not row['speakerScreenLabel']:
                    row['reviewHold']='ocr_missing'
            rows.append(row)
        if engine is None and ocr_text:
            from commu_reconcile import reconcile
            reconcile([r for r in rows if 'bodyOptions' in r],people)
        return {'schemaVersion':1,'source':'local_video','status':'needs_review',
                'dialogueRegion':roi,'nameRegion':name_roi,'privateTextIncluded':ocr_text,'backend':backend,'candidates':rows}
    finally:cap.release()


def region(s):
    x,y,r,b=map(float,s.split(','))
    if not (0<=x<r<=1 and 0<=y<b<=1):raise ValueError('範囲は左,上,右,下を0〜1で指定')
    return x,y,r,b


def select_regions(path,body,name,ocr,preview_second):
    cap=cv2.VideoCapture(str(path))
    cap.set(cv2.CAP_PROP_POS_MSEC,preview_second*1000)
    ok,frame=cap.read();cap.release()
    if not ok:raise ValueError("指定時刻を表示できません。--preview-second を変更してください")
    h,w=frame.shape[:2];scale=min(1,1200/w,780/h)
    view=cv2.resize(frame,None,fx=scale,fy=scale);h,w=view.shape[:2]
    def choose(title):
        x,y,r,b=cv2.selectROI(title,view,False)
        cv2.destroyAllWindows()
        if not r or not b:raise ValueError('範囲が未選択です')
        return (x/w,y/h,(x+r)/w,(y+b)/h)
    if body is None:body=choose("1. Select full dialogue text area - Enter")
    if ocr and name is None:name=choose("2. Select speaker name area - Enter")
    return body,name


def stamp(s):
    ms=round(s*1000)
    h,ms=divmod(ms,3600000);m,ms=divmod(ms,60000);sec,ms=divmod(ms,1000)
    return f'{h:02}:{m:02}:{sec:02}.{ms:03}'


def export_transcript(report,path):
    if 'fukuoka-trip-deploy' in path.resolve().parts:raise ValueError('私的な文字起こしの保存先が公開フォルダです')
    rows=report['candidates']
    path.parent.mkdir(parents=True,exist_ok=True)
    # No fabricated line: empty/unreadable texts and names remain explicitly unknown.
    with path.with_suffix('.txt').open('x',encoding='utf-8-sig') as f:
        for r in rows:
            f.write(f"[{stamp(r['startSec'])}] {r.get('speakerScreenLabel') or '【話者不明】'}：{r.get('privateText') or '【判読不能】'}{' [要確認]' if r.get('requiresReview') else ''}\n")
    with path.with_suffix('.csv').open('x',encoding='utf-8-sig',newline='') as f:
        writer=csv.writer(f);writer.writerow(['開始時刻','最終表示時刻','画面の話者名','OCR本文','判定'])
        for r in rows:writer.writerow([stamp(r['startSec']),stamp(r['sampleSec']),r.get('speakerScreenLabel',''),r.get('privateText',''),'未確認'])
    with path.with_suffix('.json').open('x',encoding='utf-8') as f:json.dump(report,f,ensure_ascii=False,indent=2)


def main():
    p=argparse.ArgumentParser()
    p.add_argument('video',type=Path)
    p.add_argument('--region',type=region,help='left,top,right,bottom as fractions')
    p.add_argument('--name-region',type=region)
    p.add_argument('--seconds',type=float,default=120,help='0 = full recording')
    p.add_argument('--preview-second',type=float,default=8)
    p.add_argument('--layout',type=Path,help='reuse saved body and speaker regions')
    p.add_argument('--choose-layout',action='store_true',help='choose a new layout')
    p.add_argument('--ocr-text',action='store_true',help='PRIVATE output only; do not commit raw OCR')
    p.add_argument('--backend',choices=['rapid','tesseract'],default='tesseract')
    p.add_argument('--player-label')
    p.add_argument('--transcript',action='store_true',help='write private TXT, CSV and JSON; implies OCR')
    p.add_argument('--out',type=Path,required=True)
    a=p.parse_args()
    a.ocr_text=a.ocr_text or a.transcript
    if not a.video.is_file() or a.seconds<0 or a.out.exists():p.error('入力、秒数、出力先の重複を確認してください')
    if a.ocr_text and 'fukuoka-trip-deploy' in a.out.resolve().parts:p.error('本文OCRの保存先は公開フォルダ外にしてください')
    if a.transcript and any(a.out.with_suffix(x).exists() for x in ('.txt','.csv','.json')):p.error('出力ファイルが既に存在します')
    if a.ocr_text and a.backend=='tesseract':check_ocr()
    if a.layout and a.layout.exists() and not a.choose_layout:
        saved=json.loads(a.layout.read_text(encoding='utf-8'))
        if not a.region:a.region=region(','.join(map(str,saved['dialogueRegion'])))
        if not a.name_region and saved.get('nameRegion'):a.name_region=region(','.join(map(str,saved['nameRegion'])))
    if not a.region or (a.ocr_text and not a.name_region):
        a.region,a.name_region=select_regions(a.video,a.region,a.name_region,a.ocr_text,a.preview_second)
    if a.layout and (a.choose_layout or not a.layout.exists()):
        a.layout.parent.mkdir(parents=True,exist_ok=True)
        a.layout.write_text(json.dumps({'dialogueRegion':a.region,'nameRegion':a.name_region}),encoding='utf-8')
    report=scan(a.video,a.region,a.seconds,a.name_region,a.ocr_text,a.backend,a.player_label)
    if a.transcript:export_transcript(report,a.out)
    else:
        with a.out.open('x',encoding='utf8') as f:json.dump(report,f,ensure_ascii=False,indent=2)
    print(len(report['candidates']),'件の切り替わり候補 / 本文取得:',sum(bool(r.get('privateText')) for r in report['candidates']))
if __name__=='__main__':main()
