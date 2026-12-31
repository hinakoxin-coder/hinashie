import sys,tempfile,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
from commu_chunks import scan_in_chunks, merge, windows

class ChunksTest(unittest.TestCase):
    def test_resume_only_pending_and_merge(self):
        calls=[]
        def run(video,**kw):
            calls.append(kw["start"])
            return {"candidates":[{"startSec":58,"sampleSec":62,"speakerId":"a","privateText":"test","flags":[]}]} if kw["start"]<60 else {"candidates":[]}
        with tempfile.TemporaryDirectory() as d:
            kwargs=dict(source_sha256="a"*64,duration=121,backend="tesseract",max_chunks=1,scan_fn=run)
            a=scan_in_chunks("v",d,**kwargs);self.assertEqual(a["progress"]["done"],1)
            b=scan_in_chunks("v",d,**kwargs);self.assertEqual(b["progress"]["done"],2)
            c=scan_in_chunks("v",d,**kwargs);self.assertEqual(c["progress"]["done"],3)
            self.assertEqual(calls,[0,56,116])
            self.assertEqual(len(c["candidates"]),1)
            self.assertEqual(c["candidates"][0]["chunkIndices"],[0,1])
            scan_in_chunks("v",d,**kwargs);self.assertEqual(len(calls),3)
    def test_disagreement_kept(self):
        a={"startSec":58,"sampleSec":62,"speakerId":"a","privateText":"one"}
        b={**a,"privateText":"two"}
        rows=merge([{"candidates":[a]},{"candidates":[b]}])
        self.assertEqual(len(rows),2)
        self.assertTrue(all(r["requiresReview"] for r in rows))
    def test_failure_does_not_stop_other_chunk(self):
        calls=[]
        def run(video,**kw):
            calls.append(kw["start"])
            if kw["start"]==0 and calls.count(0)==1:raise RuntimeError("temporary")
            return {"candidates":[]}
        with tempfile.TemporaryDirectory() as d:
            kwargs=dict(source_sha256="a"*64,duration=100,backend="tesseract",max_chunks=2,scan_fn=run)
            a=scan_in_chunks("v",d,**kwargs)
            self.assertEqual(a["progress"]["pending"],[0])
            b=scan_in_chunks("v",d,**kwargs)
            self.assertEqual(b["progress"]["done"],2)
            self.assertEqual(calls,[0,56,0])
