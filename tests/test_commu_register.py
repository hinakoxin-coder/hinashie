import sys,tempfile,unittest
from pathlib import Path
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
from commu_register import register
from commu_source import source_id,resolve
from commu_ingest import read,source_metadata,import_bundle
from commu_batch import run_queue
from test_commu_ingest import fixture,bundle

class Register(unittest.TestCase):
    def test_drive_synced_alternative_and_recording_only_publish(self):
        with tempfile.TemporaryDirectory() as d:
            home=Path(d);root=home/"site";fixture(root)
            video=home/"drive"/"video.mp4";video.parent.mkdir();video.write_bytes(b"test")
            queue=home/"jobs.json";cache=home/"cache"
            ident="recording-test-story"
            with patch("commu_register.probe",return_value=(11.1,True)):
                for _ in range(2):
                    self.assertEqual(register(root,ident,"試験コミュ","event",[home/"missing.mp4",video],queue)["durationSeconds"],12)
            job=read(queue,{})["jobs"][0]
            self.assertEqual(len(read(queue,{})["jobs"]),1)
            self.assertEqual(source_id(job),ident)
            self.assertEqual(resolve(job,cache),video)
            self.assertNotIn(str(video),(root/"recording-sources.json").read_text())
            _,meta,ep=source_metadata(root,ident)
            self.assertEqual(ep["source"]["kind"],"recording")
            self.assertIsNone(ep["source"]["url"])
            self.assertFalse((root/"episodes").exists())
            raw={"candidates":[{"speakerId":"a","speakerScreenLabel":"甲","privateText":"候補","startSec":2,"sampleSec":3}]}
            with patch("commu_batch.probe",return_value=(11.1,True)):
                result=run_queue(root,[job],cache,scan_fn=lambda *args:raw)[0]
            self.assertEqual(result["status"],"ocr_ready")
            b=bundle();b["videoId"]=ident
            with self.assertRaises(ValueError):import_bundle(root,b,True)
            b.update(alignment="recording_seconds",recording={"id":"episode-1","label":"提供録画","durationSeconds":12,"sourceSha256":job["expectedSha256"]})
            import_bundle(root,b,True)
            self.assertEqual(len(source_metadata(root,ident)[2]["recording"]["turns"]),2)
            video.write_bytes(b"other")
            report=run_queue(root,[job],cache,scan_fn=lambda *args:self.fail("wrong file must not be read"))[0]
            self.assertEqual(report["status"],"needs_attention")
    def test_invalid_registration(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)/"site";fixture(root)
            with self.assertRaises(ValueError):source_id({"recordingSourceId":"recording-test","youtubeUrl":"https://youtu.be/testing0001"})
            with self.assertRaises(FileNotFoundError):register(root,"recording-test","test","music",[root/"absent"],Path(d)/"jobs.json")
            self.assertFalse((root/"recording-sources.json").exists())

    def test_multi_part_preserves_previous_recording_and_evidence(self):
        from commu_ingest import write
        from test_commu_ingest import VID
        with tempfile.TemporaryDirectory() as d:
            root=Path(d);fixture(root)
            b=bundle();b.update(alignment="recording_seconds",recording={"id":"episode-1","label":"第1話","durationSeconds":12,"sourceSha256":"a"*64})
            import_bundle(root,b,True)
            cat=read(root/"catalog.json",{});cat["episodes"][0]["partCount"]=3;write(root/"catalog.json",cat)
            first=source_metadata(root,VID)[2]["recording"]
            b["recording"]={"id":"episode-2","label":"第2話","durationSeconds":12,"sourceSha256":"b"*64}
            import_bundle(root,b,True);import_bundle(root,b,True)
            ep=source_metadata(root,VID)[2]
            self.assertEqual(ep["recording"],first)
            self.assertEqual([r["id"] for r in ep["additionalRecordings"]],["episode-2"])
            b["recording"]["id"]="episode-4"
            with self.assertRaises(ValueError):import_bundle(root,b,True)
            self.assertEqual(len(read(root/"profile-facts.json",{})["entries"]),2)
