import json
import sys
import tempfile
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
import commu_ingest as m
import commu_batch as batch

VID="testing0001"

def fixture(root):
    m.write(root/"characters.json",{"schemaVersion":1,"characters":[{"id":"a","name":"甲","aliases":[]},{"id":"b","name":"乙","aliases":[]}]})
    m.write(root/"catalog.json",{"schemaVersion":1,"episodes":[],"categories":[{"id":c} for c in m.CATEGORIES]})
    m.write(root/"inventory.json",{"videos":[{"videoId":VID,"title":"テスト楽曲コミュ","category":"music","durationSeconds":120,"publishedAt":"2026-01-01"}]})

def bundle():
    return {"schemaVersion":1,"videoId":VID,"alignment":"same_video_seconds","contentType":"original_summaries","turns":[
        {"id":"a1","startSec":2,"endSec":5,"speakerId":"a","summary":"乙と散歩するのが好きだと説明する。","mentionedIds":["b"]},
        {"id":"a2","startSec":5,"endSec":9,"speakerId":"b","summary":"次の休日も誘う。","targetIds":["a"]}],
        "facts":[{"subjectId":"a","section":"daily","label":"趣味","statement":"乙との散歩が好き。","basis":"reported","relatedIds":["b"],"turnIds":["a1"]}]}

class Ingest(unittest.TestCase):
    def test_preview_and_idempotent_apply(self):
        with tempfile.TemporaryDirectory() as p:
            root=Path(p);fixture(root); d=bundle()
            self.assertEqual(m.import_bundle(root,d)["turns"],2)
            self.assertFalse((root/"episodes").exists())
            m.import_bundle(root,d,True);m.import_bundle(root,d,True)
            index=m.read(root/"knowledge-index.json",{})
            self.assertEqual(len(index["rows"]),2)
            f=m.read(root/"knowledge-notes.json",{})["profileEntries"]
            self.assertEqual(len(f),1)
            self.assertEqual(f[0]["evidenceRefs"][0]["fingerprint"],index["rows"][0]["fingerprint"])
            self.assertEqual(m.read(root/"catalog.json",{})["episodes"][0]["characterIds"],["a","b"])
    def test_refs_and_raw_rejected(self):
        with tempfile.TemporaryDirectory() as p:
            root=Path(p);fixture(root)
            for mutation in ("unknown","raw","order","alignment","unrelated"):
                d=bundle()
                if mutation=="unknown":d["turns"][0]["speakerId"]="missing"
                if mutation=="raw":d["turns"][0]["privateText"]="raw"
                if mutation=="order":d["turns"].reverse()
                if mutation=="alignment":d["alignment"]="unknown"
                if mutation=="unrelated":d["facts"][0]["turnIds"]=["missing"]
                with self.assertRaises(ValueError):m.import_bundle(root,d,True)
            self.assertFalse((root/"episodes").exists())
    def test_local_summarize_uses_exact_speaker_and_resumes(self):
        with tempfile.TemporaryDirectory() as p:
            root=Path(p);fixture(root)
            scan={"candidates":[{"startSec":2,"sampleSec":5,"speakerScreenLabel":"甲","privateText":"散歩原文テスト"},
                                {"startSec":7,"sampleSec":9,"speakerScreenLabel":"不明","privateText":"不明"}]}
            calls=[]
            def fake(model,payload):
                calls.append(payload)
                return {"turns":[{"id":"t-0","summary":"散歩について説明する。"}],"facts":[]}
            out=root/"private.json"
            result=m.summarize(root,scan,VID,"test",out,offset=0,chat=fake)
            m.summarize(root,scan,VID,"test",out,offset=0,chat=fake)
            self.assertEqual(len(calls),1);self.assertEqual(result["held"],["t-1"])
            self.assertEqual(result["turns"][0]["speakerId"],"a")
            self.assertNotIn("散歩原文テスト",out.read_text())
    def test_batch_cache_and_failure_isolation(self):
        with tempfile.TemporaryDirectory() as p:
            root=Path(p);fixture(root)
            video=root/"recording.mp4";video.write_bytes(b"test")
            job={"videoId":VID,"file":str(video),"dialogueRegion":[0,.5,1,.9],"nameRegion":[0,.4,.2,.5],"seconds":0,"offset":0,"model":"local","alignment":"same_video_seconds"}
            calls=[]
            def scan(*a):calls.append(1);return {"candidates":[{"speakerId":"a","startSec":2,"sampleSec":4,"privateText":"確認"}]}
            def summarize(*a):return bundle()
            jobs=[{**job,"file":str(root/"missing.mp4")},job]
            for _ in range(2):
                r=batch.run_queue(root,jobs,root/"cache",True,scan,summarize)
                self.assertEqual(r[0]["status"],"needs_attention")
                self.assertTrue(r[1]["applied"])
            self.assertEqual(len(calls),1)
if __name__=="__main__":unittest.main()

class CommentaryPointTest(unittest.TestCase):
    def test_coherent_point_saved_with_fingerprints_and_no_duplicate(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d);fixture(root)
            data=bundle();data.update(alignment="recording_seconds",recording={"id":"episode-1","label":"第1話","durationSeconds":12,"sourceSha256":"a"*64})
            data["points"]=[{"title":"散歩を通じた交流","body":"二人は散歩を楽しみ、次の休日も誘っている。趣味が交流の接点となっている。","basis":"interpretation","facets":[{"characterId":"a","section":"relationships","label":"乙との交流"}],"turnIds":["a1","a2"]}]
            m.import_bundle(root,data,True);m.import_bundle(root,data,True)
            rec=m.source_metadata(root,VID)[2]["recording"]
            self.assertEqual(len(rec["commentaryPoints"]),1)
            self.assertEqual([r["fingerprint"] for r in rec["commentaryPoints"][0]["evidenceRefs"]],[r["fingerprint"] for r in rec["turns"]])
            data["points"][0]["turnIds"]=["unsupported"]
            with self.assertRaises(ValueError):m.import_bundle(root,data,True)
