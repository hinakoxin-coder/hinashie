import sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
import commu_ocr_metrics as metrics
try:
    import numpy as np
    from commu_rapid import body_lines,name_crop,pick
except ImportError:
    raise unittest.SkipTest('optional local numpy')

class RapidTest(unittest.TestCase):
    def test_two_lines_and_white_name(self):
        a=np.full((130,220),220,np.uint8)
        a[8:28,10:95]=40;a[50:75,10:155]=40
        self.assertEqual(len(list(body_lines(a))),2)
        n=np.full((40,100),140,np.uint8);n[10:25,10:40]=255
        c=name_crop(n);self.assertLess(c.min(),20)
    def test_does_not_choose_truncated_line(self):
        p={'text':'これは完全な本文','confidence':.5};q={'text':'本文','confidence':1.0}
        self.assertEqual(pick(p,q),p)
    def test_metrics_no_silent_missing(self):
        ref=[{'startSec':1,'speakerId':'a','text':'正解'},{'startSec':3,'speakerId':'b','text':'別'}]
        rows=[{'startSec':1,'speakerId':'a','privateText':'誤り','requiresReview':True}]
        out=metrics.evaluate(ref,rows)
        self.assertEqual(out['unmatchedReferenceCount'],1)
        self.assertEqual(out['unflaggedVisualMismatchCount'],0)
        self.assertEqual(out['speakerMatches'],1)
