import json
import sys
import tempfile
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
from commu_duplicate import possible_duplicates


class DuplicateTest(unittest.TestCase):
    def test_hold_and_reject_conflicting_speaker(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            (root/"episodes").mkdir()
            turns=[{"startSec":i*4,"endSec":i*4+3,"speakerId":"a"} for i in range(20)]
            (root/"episodes"/"e.json").write_text(json.dumps({"id":"e","recording":{"id":"r","durationSeconds":80,"turns":turns}}))
            rows=[{"startSec":t["startSec"]+.25,"sampleSec":t["endSec"]-.25,"speakerId":"a" if i<15 else None} for i,t in enumerate(turns)]
            scan={"candidates":rows}
            self.assertEqual(possible_duplicates(scan,79.8,root)[0]["matchedTurns"],20)
            self.assertEqual(possible_duplicates(scan,190,root),[])
            rows[5]["speakerId"]="b"
            self.assertEqual(possible_duplicates(scan,79.8,root),[])
