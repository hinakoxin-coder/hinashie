"""Private OCR candidate selection. No reference dialogue or API required."""
import argparse
import subprocess
from collections import Counter
from difflib import SequenceMatcher
import json
from pathlib import Path
import re
import unicodedata


def recognize(exe,png,mode):
    result=subprocess.run([exe,'stdin','stdout','-l','jpn','--psm',str(mode),'-c','tessedit_create_tsv=1'],
                          input=png,capture_output=True,timeout=30,check=True)
    words=[]
    for line in result.stdout.decode('utf8').splitlines()[1:]:
        fields=line.split('\t',11)
        if len(fields)==12 and fields[0]=='5' and fields[11].strip():
            words.append((fields[11],float(fields[10])))
    return {'text':' '.join(w for w,_ in words),'confidence':min((c for _,c in words),default=0)}


def compact(s):
    return re.sub(r'(?<![A-Za-z0-9])\s+|\s+(?![A-Za-z0-9])', '', (s or '').strip())


def key(s):
    return ''.join(unicodedata.normalize('NFKC', s or '').split())


def select(options):
    items = [(compact(o.get('text')), float(o.get('confidence') or 0)) for o in options]
    items = [(s,c) for s,c in items if s]
    if not items:
        return '', ['blank']
    base, score = items[0]
    flags = []
    original = base
    def broken(s):
        return sum(abs(s.count(a)-s.count(b)) for a,b in [('『','』'),('「','」'),('（','）')])

    for s,c in items[1:]:
        if key(s)==key(base):
            continue
        flags = ['variants']
        # Avoid losing entire lines to an overconfident partial crop.
        if not .87 <= len(key(s))/len(key(base)) <= 1.13:
            continue
        if broken(s)>broken(base):
            continue
        if c > score + 15 and SequenceMatcher(None,key(base),key(s),autojunk=False).ratio() >= .78:
            base,score = s,c
    # Preserve a prefix skipped by the alternative crop. Accept only
    # a high-confidence suffix supported by two separate OCR passes.
    for alt,c in items[1:]:
        if c<70 or len(alt)<12 or len(alt)>=len(original)*.87 or sum(x==alt for x,_ in items)<2:
            continue
        tail=original[-len(alt):]
        if SequenceMatcher(None,tail,alt).ratio()>=.85 and tail!=alt:
            base=original[:-len(alt)]+alt
            flags.append('suffix_consensus')
            break
    if score < 55:
        flags.append('low_confidence')
    return base,flags


def reconcile(rows, people=()):
    labels = {key(x['name']):x['id'] for x in people}
    for x in people:
        for alias in x.get('aliases',[]):
            if key(alias) in labels and labels[key(alias)] != x['id']:
                labels[key(alias)] = None
            else:
                labels[key(alias)] = x['id']
    seen = Counter()
    for row in rows:
        names = [key(x['text']) for x in row['nameOptions'] if key(x['text'])]
        votes = Counter(names).most_common()
        label = votes[0][0] if votes and (len(votes)==1 or votes[0][1]>votes[1][1]) else ''
        row['speakerScreenLabel'] = label
        row['speakerId'] = labels.get(label)
        if label:
            seen[label] += 1
        text,flags = select(row['bodyOptions'])
        if len(votes)!=1 or not label:
            flags.append('check_label')
        row['privateText'],row['flags'] = text,flags
        row['reviewHold'] = 'ocr_missing' if not text or not label else 'local_visual_candidate'
    # Only suggest a name with a matching first character, honorific and
    # multiple independent appearances in the name box. Keep original options.
    active = {n for n,count in seen.items() if count>=2 and len(n)>=2 and labels.get(n)}
    full = {key(p['name']) for p in people if any(labels[n]==p['id'] for n in active)}
    def fix(m):
        word = m[1]
        if word in labels:
            return word
        matches = [n for n in active|full if len(n)==len(word) and n[:-1]==word[:-1]]
        return matches[0] if len(matches)==1 else word
    for row in rows:
        old = row['privateText']
        new = re.sub(r'(?<![一-龯])([一-龯]{2,5})(?=さん|ちゃん|先輩|くん)',fix,old)
        if old != new:
            row['flags'].append('name_suggestion')
            row['privateText'] = new
    return rows


def replay(audit, people):
    rows, held = [], []
    last = -1
    for s in audit['visualSpans']:
        if 'textOCR' not in s:
            continue
        a,b = s['startSec'],s['endSec']
        if a<last or b<=a:
            raise ValueError('Invalid span timeline')
        last = a
        row = dict(startSec=a,sampleSec=b,spanId=s['id'],
                   nameOptions=[s['speakerOCR'],*s.get('speakerOCRAlternatives',[]),*s.get('nativeSpeakerOCRAlternatives',[])],
                   bodyOptions=[s['textOCR'],*s.get('nativeTextOCRAlternatives',[])])
        (held if b-a < .15 or s.get('status')=='unreadable' else rows).append(row)
    return dict(schemaVersion=1,source='cached_visual_ocr',sourceSha256=audit['sourceSha256'],
                status='needs_review',privateTextIncluded=True,candidates=reconcile(rows,people),shortSpans=held)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('audit',type=Path)
    parser.add_argument('out',type=Path)
    parser.add_argument('--people',type=Path,default=Path(__file__).resolve().parents[1]/'fukuoka-trip-deploy/commu/characters.json')
    parser.add_argument('--player-label')
    args=parser.parse_args()
    if 'fukuoka-trip-deploy' in args.out.resolve().parts:
        parser.error('Private output only')
    people=json.loads(args.people.read_text(encoding='utf8'))['characters']
    if args.player_label:
        next(p for p in people if p['id']=='producer')['aliases'].append(args.player_label)
    result=replay(json.loads(args.audit.read_text(encoding='utf8')),people)
    with args.out.open('x',encoding='utf8') as f:
        json.dump(result,f,ensure_ascii=False,indent=2)
