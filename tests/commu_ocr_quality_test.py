import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
from commu_ocr_quality import resolve_speaker,rejected_candidate
import unittest

class QualityTests(unittest.TestCase):
    people={"producer":{"name":"プロデューサー","aliases":["P"]},"asari":{"name":"あさり先生"},"temari":{"name":"月村手毬","aliases":["手毬"]}}
    def candidate(self, speaker, a, b, x=.99, y=.95):
        return {"speakerId":speaker,"flags":["check_label"],"nameOptions":[{"text":a,"confidence":x},{"text":b,"confidence":y}]}
    def test_producer(self):
        self.assertEqual(resolve_speaker(self.candidate("producer","プロデューサー","プロデューサ-"),self.people),"producer")
    def test_asari(self):
        self.assertEqual(resolve_speaker(self.candidate(None,"あさり先生","あさり先生"),self.people),"asari")
    def test_confusable(self):
        self.assertEqual(resolve_speaker(self.candidate("temari","手毬","手毯",.75,.8),self.people),"temari")
    def test_conflict(self):
        self.assertIsNone(resolve_speaker(self.candidate(None,"あさり先生","プロデューサー"),self.people))
        self.assertIsNone(resolve_speaker(self.candidate("producer","P","Pk",.26,.57),self.people))
    def test_blank(self):
        c={"flags":["blank"],"lineOptions":[],"secondaryOcr":{"agrees":False}}
        self.assertTrue(rejected_candidate(c))
        self.assertFalse(rejected_candidate({**c,"lineOptions":[[{"text":"あ","confidence":.9}]]}))
        self.assertFalse(rejected_candidate({**c,"secondaryOcr":{"agrees":True}}))
if __name__=="__main__":
    unittest.main()
