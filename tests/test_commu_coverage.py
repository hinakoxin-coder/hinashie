import sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
from commu_ffmpeg import track_span,uncovered

class CoverageTest(unittest.TestCase):
    def test_unreadable_name_and_dropped_transition(self):
        spans=[]
        for i,kind in enumerate(["body_and_name"]*4+["body_without_name"]*2+["no_body_signal"]*2+["body_and_name"]):
            track_span(spans,i/4,kind,.25)
        # A normal row covers only the first second.
        self.assertEqual(uncovered(spans,[(0,.75,None,None)],4),[
          {"startSec":1,"endSec":1.5,"kind":"body_without_name"},
          {"startSec":2,"endSec":2.25,"kind":"body_and_name"}])
    def test_offset_and_partial_span(self):
        spans=[]
        for i in range(8):track_span(spans,20+i/4,"body_and_name",.25)
        self.assertEqual(len(spans),1)
        self.assertEqual(uncovered(spans,[(20.5,21.25,None,None)],4),[
          {"startSec":20,"endSec":20.5,"kind":"body_and_name"},
          {"startSec":21.5,"endSec":22,"kind":"body_and_name"}])
