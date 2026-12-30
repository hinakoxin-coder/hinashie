import sys
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
import commu_reconcile as m


class TestReconcile(unittest.TestCase):
    def test_partial_and_brackets(self):
        self.assertEqual(m.select([dict(text='「眠る」',confidence=10),dict(text='I眠る」',confidence=99)])[0],'「眠る」')
        self.assertEqual(m.select([dict(text='前半です。後半です。',confidence=0),dict(text='後半です。',confidence=99)])[0],'前半です。後半です。')

    def test_replay_without_reference(self):
        def span(i,names):
            return dict(id=str(i),startSec=i,endSec=i+1,speakerOCR=dict(text=names[0]),
                        nativeSpeakerOCRAlternatives=[dict(text=n) for n in names[1:]],
                        textOCR=dict(text='これは 例 です。',confidence=80))
        a=dict(sourceSha256='source',visualSpans=[span(1,['甲','乙','乙']),span(2,['甲','乙']),span(3,['匿名'])])
        r=m.replay(a,[dict(name='乙',id='b')])
        self.assertEqual([x['speakerId'] for x in r['candidates']],['b',None,None])
        self.assertEqual(r['candidates'][0]['privateText'],'これは例です。')
        self.assertEqual(r['candidates'][1]['reviewHold'],'ocr_missing')

    def test_held(self):
        s=dict(id='a',startSec=1,endSec=1.01,speakerOCR=dict(text='甲'),textOCR=dict(text='声'))
        r=m.replay(dict(sourceSha256='test',visualSpans=[s]),[])
        self.assertEqual(len(r['shortSpans']),1)
        self.assertFalse(r['candidates'])
