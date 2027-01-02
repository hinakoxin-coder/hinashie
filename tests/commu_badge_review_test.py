import sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
import numpy as np
from commu_badge_review import classify,body_agrees
class BadgeReviewTest(unittest.TestCase):
    def test_two_independent_templates(self):
        a=np.array([1.,0.]);b=np.array([0.,1.]); templates=[("a1","A",a),("a2","A",a),("b1","B",b),("b2","B",b)]
        self.assertEqual(classify(a,150,templates)[0],"A")
        self.assertIsNone(classify(a,150,templates,exclude="a1")[0])
        self.assertIsNone(classify(a,20,templates)[0])
    def test_ambiguous(self):
        a=np.array([1.,0.]);t=[("a1","A",a),("a2","A",a),("b1","B",a),("b2","B",a)]
        self.assertIsNone(classify(a,150,t)[0])
    def test_text_not_reconstructed(self):
        row=[{"text":"テスト","confidence":.99},{"text":"テスト","confidence":.98}]
        c={"flags":["check_label"],"privateText":"テスト","lineOptions":[row]}
        self.assertTrue(body_agrees(c))
        self.assertFalse(body_agrees({**c,"privateText":"別の本文"}))
        self.assertFalse(body_agrees({**c,"flags":["check_label","variants"]}))
if __name__=="__main__":unittest.main()
