"""Conservative agreement gate for existing screen OCR candidates.
Agreement is not full visual verification; the original spelling is preserved.
"""
import argparse,json,re,unicodedata
def norm(s):
    return re.sub(r'\s+','',unicodedata.normalize('NFKC',s))
def lines(s):
    return [norm(l) for l in s.splitlines() if norm(l)]
def decision(r):
    if r.get('error') or not r.get('tess') or not r.get('rapid'):return None
    existing=r['existing']; old=lines(existing); rapid=r['rapid']
    # Do not accept punctuation-only rows or long runs where both OCR engines
    # tend to collapse repeated glyphs. Keep them separately for image review.
    if not re.search(r'[ぁ-んァ-ヶ一-龯a-zA-Z0-9]',existing) or re.search(r'[.…・~〜～ー―—\-]{4,}',existing):return None
    if len(old)!=len(rapid) or not all(len(q)>=2 for q in rapid):return None
    if any(len({norm(o['text']) for o in q})!=1 or min(o['confidence'] for o in q)<.92 for q in rapid):return None
    if [norm(q[0]['text']) for q in rapid]!=old:return None
    variants=[k for k,v in r['tess'].items() if lines(v)==old]
    if not variants:return None
    return {'method':'independent_ocr_consensus','engines':['rapid','tesseract-jpn'], 'variants':variants,'sampleSec':r['part']*r.get('splitSeconds',900)+r['sample'],'reviewBasis':'provided_drive_split_frame','typography':'width_and_whitespace_normalized','minPrimaryConfidence':min(o['confidence'] for q in rapid for o in q)}
def main():
    p=argparse.ArgumentParser();p.add_argument('results');p.add_argument('output');a=p.parse_args()
    rows=[json.loads(l) for l in open(a.results)];out=[]
    for r in rows:
        d=decision(r)
        if d:out.append({'rec':r['rec'],'id':r['id'],'sec':r['sec'],'bodyReview':d})
    with open(a.output,'w') as f:json.dump(out,f,ensure_ascii=False,indent=2)
    print('accepted',len(out),'of',len(rows))
if __name__=='__main__':main()
