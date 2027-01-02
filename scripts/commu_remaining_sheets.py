"""Produce small, comparison-only screens for outstanding OCR rows."""
import json,sys,argparse
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageDraw,ImageFont
from commu_text_review import frame
def main():
 p=argparse.ArgumentParser();p.add_argument('--held',required=True);p.add_argument('--results',required=True);p.add_argument('--video',required=True);p.add_argument('--output',required=True);p.add_argument('--prefix',default='misuzu');a=p.parse_args()
 held=json.load(open(a.held));res={(r['rec'],r['id']):r for r in map(json.loads,open(a.results))}
 rows=[]
 for t in held:
  r=res.get((t['rec'],t['id']),{})
  if 'sample' not in r:
   part=t['sec']//900;sample=t['sec']%900
  else:part=r['part'];sample=r['sample']
  rows.append(dict(t,part=part,sample=sample))
 rows.sort(key=lambda r:(r['sec'],r['id']))
 d=Path(a.output);d.mkdir(exist_ok=True)
 (d/'targets.json').write_text(json.dumps(rows,ensure_ascii=False))
 font=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',16,index=0)
 def grab(r):return frame(a.video,r['part'],r['sample'],a.prefix)
 with ThreadPoolExecutor(8) as ex:
  for j in range(0,len(rows),20):
   chunk=rows[j:j+20];ims=list(ex.map(grab,chunk));out=Image.new('RGB',(1000,164*((len(chunk)+1)//2)),'white');draw=ImageDraw.Draw(out)
   for i,(r,im) in enumerate(zip(chunk,ims)):
    x=i%2*500;y=i//2*164
    out.paste(im.crop((0,71,500,170)),(x,y))
    draw.rectangle((x,y+99,x+499,y+162),fill='#e9edf3')
    draw.text((x+5,y+99),f'{j+i} {r["rec"]} {r["id"]} {r["sec"]}',fill='black')
    # Show actual OCR lines, preserving line breaks for comparison
    lines=r['text'].splitlines()
    for k,t in enumerate(lines[:3]):draw.text((x+6,y+110+k*16),t,font=font,fill='#323744')
   out.save(d/f'{j//20:02d}.jpg',quality=90);print(j//20,flush=True)
if __name__=='__main__':main()
