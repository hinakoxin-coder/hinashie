import json
from unittest.mock import patch
from pathlib import Path
import sys,tempfile,unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
import commu_source as source
import commu_ingest as ingest
import commu_batch as batch
from commu_review import template,apply_review
from test_commu_ingest import fixture,bundle,VID

class SourceTest(unittest.TestCase):
    def test_url_validation(self):
        self.assertEqual(source.video_id("https://youtu.be/"+VID+"?si=x"),VID)
        self.assertEqual(source.video_id("https://www.youtube.com/watch?v="+VID),VID)
        for value in ["https://youtube.com.attacker.invalid/watch?v="+VID,"http://youtu.be/"+VID,"https://youtube.com/playlist?list=x","https://foo@youtube.com/watch?v="+VID]:
            with self.assertRaises(ValueError):source.video_id(value)
        with self.assertRaises(ValueError):source.source_id({"youtubeUrl":"https://youtu.be/"+VID,"videoId":"abcdefghijk"})
    def test_authorized_video_only_download_command_and_cache(self):
        with tempfile.TemporaryDirectory() as p:
            cache=Path(p);job={"youtubeUrl":"https://youtu.be/"+VID,"alignment":"same_video_seconds"}
            with self.assertRaises(PermissionError):source.resolve(job,cache)
            calls=[]
            def fake(cmd,**kwargs):
                calls.append(cmd)
                Path(cmd[cmd.index("--output")+1]).write_bytes(b"mock-video")
            job["downloadAuthorized"]=True
            path=source.resolve(job,cache,fake,lambda p:(5.0,False))
            self.assertTrue(path.is_file())
            self.assertIn("bv[ext=mp4][acodec=none]",calls[0])
            self.assertIn("--ignore-config",calls[0]);self.assertIn("--no-cookies",calls[0])
            source.resolve(job,cache,fake,lambda p:(5.0,False))
            self.assertEqual(len(calls),1)
            with self.assertRaises(ValueError):source.resolve(job,cache,fake,lambda p:(5.0,True))
    def test_independent_recording_import_and_idempotence(self):
        with tempfile.TemporaryDirectory() as p:
            root=Path(p);fixture(root);d=bundle()
            d.update(alignment="recording_seconds",recording={"id":"episode-1","label":"提供録画","durationSeconds":12,"sourceSha256":"a"*64})
            self.assertEqual(ingest.import_bundle(root,d)["turns"],2)
            self.assertFalse((root/"episodes").exists())
            ingest.import_bundle(root,d,True);ingest.import_bundle(root,d,True)
            cat=ingest.read(root/"catalog.json",{});ep=ingest.read(root/cat["episodes"][0]["file"],{})
            self.assertEqual(len(ep["recording"]["turns"]),2);self.assertEqual(ep["source"]["durationSeconds"],120)
            self.assertFalse(ep["evidence"]);self.assertFalse((root/"knowledge-index.json").exists())
            profiles=ingest.read(root/"profile-facts.json",{})["entries"]
            self.assertEqual(len(profiles),1)
            ref=profiles[0]["evidenceRefs"][0]
            self.assertTrue(ref["id"].startswith("recording:"))
            self.assertEqual(ref["fingerprint"],ep["recording"]["turns"][0]["fingerprint"])
            d["turns"][0]["summary"]="異なる内容。"
            with self.assertRaises(ValueError):ingest.import_bundle(root,d,True)
            self.assertEqual(ingest.read(root/cat["episodes"][0]["file"],{})["recording"]["turns"][0]["summary"],ep["recording"]["turns"][0]["summary"])
    def test_review_is_digest_bound_and_preserves_original(self):
        with tempfile.TemporaryDirectory() as p:
            root=Path(p);fixture(root)
            scan={"candidates":[{"startSec":2,"sampleSec":4,"speakerScreenLabel":"不明","privateText":"誤り","requiresReview":True}]}
            r=template(scan,"a"*64)
            self.assertTrue(apply_review(root,scan,r,"a"*64)["candidates"][0]["requiresReview"])
            r["rows"][0].update(action="confirm",speakerScreenLabel="甲",privateText="確認済み")
            corrected=apply_review(root,scan,r,"a"*64)
            self.assertFalse(corrected["candidates"][0]["requiresReview"]);self.assertEqual(corrected["candidates"][0]["speakerId"],"a")
            self.assertTrue(scan["candidates"][0]["requiresReview"])
            with self.assertRaises(ValueError):apply_review(root,scan,r,"b"*64)
    def test_ocr_only_reuse_and_summary_hold(self):
        with tempfile.TemporaryDirectory() as p:
            root=Path(p);fixture(root);file=root/"input.mp4";file.write_bytes(b"recording")
            job={"youtubeUrl":"https://youtu.be/"+VID,"file":str(file),"alignment":"same_video_seconds"}
            calls=[]
            def scan(*args):
                calls.append(1);return {"candidates":[{"startSec":2,"sampleSec":4,"speakerScreenLabel":"甲","privateText":"候補","requiresReview":True}]}
            results=batch.run_queue(root,[job,job],root/"cache",scan_fn=scan)
            self.assertEqual(len(calls),1);self.assertEqual(results[0]["status"],"ocr_ready")
            self.assertEqual(results[0]["reviewPending"],1)
            self.assertFalse((root/"episodes").exists())
            scan_data=ingest.read(root/"cache"/(results[0]["cacheKey"]+".ocr.json"),{})
            report=ingest.summarize(root,scan_data,VID,"test",root/"summary.json",chat=lambda *args:self.fail("held row must not reach model"))
            self.assertEqual(report["held"],["t-0"])
            self.assertEqual(report["turns"],[])

    def test_window_cache_separation(self):
        with tempfile.TemporaryDirectory() as p:
            root=Path(p);fixture(root);file=root/"input.mp4";file.write_bytes(b"recording")
            job={"youtubeUrl":"https://youtu.be/"+VID,"file":str(file),"alignment":"same_video_seconds"}
            with patch("commu_ffmpeg.scan_report",return_value={"candidates":[]}) as scanner:
                jobs=[dict(job,startSec=20,endSec=40),dict(job,startSec=20,endSec=40),dict(job,startSec=40),dict(job,startSec=40,endSec=20)]
                reports=batch.run_queue(root,jobs,root/"cache")
                self.assertEqual(scanner.call_count,2)
                self.assertEqual(scanner.call_args_list[0].kwargs["start"],20)
                self.assertEqual(scanner.call_args_list[0].kwargs["end"],40)
                self.assertEqual(reports[0]["cacheKey"],reports[1]["cacheKey"])
                self.assertNotEqual(reports[0]["cacheKey"],reports[2]["cacheKey"])
                self.assertEqual(reports[3]["status"],"needs_attention")

    def test_resume_after_source_removed_and_model_failure(self):
        with tempfile.TemporaryDirectory() as p:
            root=Path(p);fixture(root);file=root/"input.mp4";file.write_bytes(b"recording")
            job={"videoId":VID,"file":str(file),"alignment":"recording_seconds","recordingId":"episode-1","recordingLabel":"第1話","model":"local"}
            def fail(*args,**kwargs):raise TimeoutError()
            def scan(*args):return {"candidates":[{"speakerScreenLabel":"甲","speakerId":"a","privateText":"原文","startSec":1,"sampleSec":3,"requiresReview":True}]}
            with patch("commu_batch.probe",return_value=(10,False)):
                first=batch.run_queue(root,[job],root/"cache",False,scan,fail)[0]
            self.assertTrue(first["ocrSaved"])
            file.unlink()
            work=ingest.read(root/"cache"/first["workFile"],{})
            review=work["review"];review["rows"][0]["action"]="confirm"
            ingest.write(root/"fix.json",review)
            job.update(resumeKey=first["cacheKey"],reviewFile=str(root/"fix.json"))
            def summarize(*args,**kw):
                return ingest.summarize(*args,**kw,chat=lambda m,p:{"turns":[{"id":p["turns"][0]["id"],"summary":"要旨"}],"facts":[]})
            result=batch.run_queue(root,[job],root/"cache",True,None,summarize)[0]
            self.assertTrue(result["readerComplete"])
            reader=ingest.read(root/"cache"/result["readerFile"],{})
            self.assertEqual(reader["turns"][0]["text"],"原文")
            ep=ingest.source_metadata(root,VID)[2]
            self.assertNotIn("原文",str(ep))
            self.assertEqual(reader["turns"][0]["fingerprint"],ep["recording"]["turns"][0]["fingerprint"])
            (root/"cache"/(first["cacheKey"]+".ocr.json")).write_text("{}")
            self.assertEqual(batch.run_queue(root,[job],root/"cache")[0]["status"],"needs_attention")

    def test_window_turn_ids_and_same_second_order(self):
        with tempfile.TemporaryDirectory() as p:
            root=Path(p);fixture(root)
            def chat(m,payload):
                return {"turns":[{"id":t["id"],"summary":"整理済み"+t["text"]} for t in reversed(payload["turns"])],"facts":[]}
            out=[]
            for a in [20,40]:
                scan={"window":{"startSec":a,"endSec":a+20},"candidates":[{"speakerScreenLabel":"甲","privateText":str(i),"startSec":a+i/4,"sampleSec":a+i/4} for i in range(2)]}
                rows=ingest.summarize(root,scan,VID,"local",root/str(a),chat=chat)["turns"]
                self.assertEqual([r["summary"] for r in rows],["整理済み0","整理済み1"])
                out.extend(r["id"] for r in rows)
            self.assertEqual(len(set(out)),4)
