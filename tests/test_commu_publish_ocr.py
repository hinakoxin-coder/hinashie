import sys,tempfile,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
from commu_publish_ocr import publish_scan
from commu_ingest import source_metadata,write
from commu_batch import run_queue
from test_commu_ingest import fixture,VID

class RawPublish(unittest.TestCase):
    def test_raw_text_is_preserved_without_llm_and_rerun_is_idempotent(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d);fixture(root)
            file=root/"video.mp4";file.write_bytes(b"fixture")
            raw="画面の文字。\nそのまま。"
            job={"videoId":VID,"alignment":"same_video_seconds","file":str(file),"model":"must-not-call"}
            scan=lambda *a:{"candidates":[{"startSec":3,"sampleSec":4,"speakerId":"a","privateText":raw},{"startSec":5,"sampleSec":6,"speakerId":None,"privateText":"話者不明の文字"}]}
            fail=lambda *a,**kw:self.fail("AI summarization must not run")
            report=run_queue(root,[job],root/"cache",True,scan,fail)[0]
            self.assertEqual(report["status"],"original_registered",report)
            rec=source_metadata(root,VID)[2]["recording"]
            self.assertEqual([t["text"] for t in rec["turns"]],[raw,"話者不明の文字"])
            self.assertIsNone(rec["turns"][1]["speakerId"])
            self.assertEqual(rec["commentaryPoints"],[])
            report=run_queue(root,[job],root/"cache",True,scan,fail)[0]
            self.assertEqual(report["originalAdded"],0)
            self.assertEqual(source_metadata(root,VID)[2]["recording"],rec)
    def test_all_parts_at_once_and_preserve_existing(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d);fixture(root)
            cat,meta,ep=source_metadata(root,VID)
            meta["partCount"]=2
            ep["source"]["sourceParts"]=[{"number":1,"startSec":0,"endSec":60,"basis":"screen_title"},{"number":2,"startSec":60,"endSec":120,"basis":"screen_title"}]
            write(root/meta["file"],ep);write(root/"catalog.json",cat)
            scan={"candidates":[{"startSec":3,"sampleSec":4,"speakerId":"a","privateText":"一話の文字"},{"startSec":70,"sampleSec":71,"speakerId":"b","privateText":"二話の文字"}]}
            report=publish_scan(root,VID,scan,"a"*64)
            self.assertEqual(report["originalAdded"],2)
            saved=source_metadata(root,VID)[2]
            self.assertEqual(saved["recording"]["turns"][0]["text"],"一話の文字")
            self.assertEqual(saved["additionalRecordings"][0]["turns"][0]["text"],"二話の文字")
            with self.assertRaises(ValueError):publish_scan(root,VID,scan,"b"*64)
            self.assertEqual(source_metadata(root,VID)[2],saved)
