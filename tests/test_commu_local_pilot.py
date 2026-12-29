import importlib.util
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest

import numpy as np
from PIL import Image, ImageDraw, ImageFont

spec=importlib.util.spec_from_file_location("pilot",Path(__file__).resolve().parents[1]/"scripts/commu_local_pilot.py")
p=importlib.util.module_from_spec(spec);spec.loader.exec_module(p)
REGIONS={"name":[0,0,10,10],"text":[0,10,10,10],"motion":[10,0,10,10]}
NAMES={"A":{"a"},"B":{"b"},"AMB":{"a","b"}}


def frames(items):
    for name,body,motion in items:
        f=np.zeros((20,20), dtype=np.uint8)
        f[:10,:10]=name;f[10:,:10]=body;f[:10,10:]=motion
        yield f


def reader(roi,kind):
    code=int(roi[0,0])
    text={0:"",40:"A",80:"B",120:"AMB",160:"unknown"}[code] if kind=="name" else {
        0:"",40:"First",80:"Second",120:"A sentence much longer than twenty-four characters",160:"Other"}[code]
    return {"text":text,"confidence":99 if text else None}


def detect(items):
    return p.detect(frames(items),[i*.04 for i in range(len(items))],len(items)*.04,REGIONS,reader,NAMES)


class PilotTests(unittest.TestCase):
    def test_sampled_visual_review_keeps_identity_and_action_separate(self):
        r=detect([(160,40,0),(160,40,0)])
        t=r["turns"][0]
        review={"sourceSha256":"hash","observations":[
            {"id":"label","turnId":t["id"],"sampleTimes":[.01],"kind":"screen_label",
             "screenLabel":"friend","characterCandidateId":"a"},
            {"id":"action","turnId":t["id"],"sampleTimes":[.02,.03],"kind":"visible_action",
             "description":"raises hand","characterCandidateId":"a"}]}
        p.attach_visual_review(r,review,"hash",{"a","b"})
        self.assertIsNone(t["speakerId"])
        self.assertEqual(t["textRaw"],"First")
        self.assertEqual(len(r["actions"]),1)
        self.assertEqual(r["visualReview"]["scope"],"sampled_frames_only")
        self.assertEqual(r["visualReview"]["observations"][0]["screenLabel"],"friend")
        with self.assertRaises(ValueError):p.attach_visual_review(r,review,"other",{"a"})
        review["observations"][0]["sampleTimes"]=[99]
        with self.assertRaises(ValueError):p.attach_visual_review(r,review,"hash",{"a"})

    def test_independent_frame_text_review_does_not_overwrite_ocr(self):
        r=detect([(40,40,0),(40,40,0)])
        t=r["turns"][0]
        t["sourceFrame"]=0
        review={"sourceSha256":"hash","observations":[{"turnId":t["id"],
            "sourceFrame":0,"originalSec":.01,"screenLabel":"A","speakerId":"a",
            "textObserved":"First!","status":"frame_read_candidate"}]}
        p.attach_frame_text_review(r,review,"hash",NAMES)
        self.assertEqual(t["textRaw"],"First")
        self.assertEqual(r["frameTextReview"]["readableCount"],1)
        self.assertEqual(r["frameTextReview"]["initialMatches"],0)
        self.assertIsNone(r["frameTextReview"]["dialogueCompleteness"])
        with self.assertRaises(ValueError):p.attach_frame_text_review(r,review,"other",NAMES)
        review["observations"][0]["speakerId"]="b"
        with self.assertRaises(ValueError):p.attach_frame_text_review(r,review,"hash",NAMES)
        review["observations"][0]["speakerId"]="a"
        review["observations"][0]["status"]="punctuation_unresolved"
        with self.assertRaises(ValueError):p.attach_frame_text_review(r,review,"hash",NAMES)
        review["observations"][0]["textObserved"]=None
        p.attach_frame_text_review(r,review,"hash",NAMES)
        self.assertEqual(r["frameTextReview"]["readableCount"],0)

    def test_ocr_tsv_literal_quote_and_no_header(self):
        data=b'noise\n5\t1\t2\t3\t4\t1\t0\t0\t10\t10\t90\t"word\n5\t1\t2\t3\t4\t2\t0\t0\t10\t10\t80\tend\n'
        self.assertEqual(p.parse_tesseract_tsv(data),{"text":'"word end',"confidence":80})
        self.assertEqual(p.parse_tesseract_tsv(b'blank'),{"text":"","confidence":None})

    @unittest.skipUnless(shutil.which("tesseract"),"local OCR not installed")
    def test_tsv_with_isolated_tessdata(self):
        output=subprocess.check_output(["tesseract","--list-langs"],text=True)
        import re
        match=re.search(r' in "([^"]+)"',output)
        if not match:self.skipTest("Tessdata directory not reported")
        model=Path(match.group(1))/"eng.traineddata"
        if not model.exists():self.skipTest("English OCR data missing")
        with tempfile.TemporaryDirectory() as tmp:
            shutil.copyfile(model,Path(tmp)/model.name)
            im=Image.new("L",(640,80),255)
            ImageDraw.Draw(im).text((15,10),"Hello",font=ImageFont.truetype("DejaVuSans.ttf",36),fill=0)
            result=p.tesseract_reader("eng",tmp)(np.array(im),"name")
            self.assertEqual(result["text"],"Hello")
            self.assertIsNotNone(result["confidence"])

    def test_fast_turns_and_blank_and_repeat(self):
        result=detect([(40,40,0),(40,40,0),(80,80,0),(40,40,0),(0,0,0),(40,40,0)])
        self.assertEqual([t["textRaw"] for t in result["turns"]],["First","Second","First","First"])
        self.assertEqual([t["speakerId"] for t in result["turns"]],["a","b","a","a"])
        self.assertEqual(result["frameCount"],6)
        self.assertIsNone(result["dialogueCompleteness"])
        self.assertIn("short_visual_span",result["turns"][1]["reviewFlags"])
        self.assertEqual(result["visualSpans"][3]["status"],"blank_or_unreadable")

    def test_long_text_preserved_unknown_and_ambiguous_not_guessed(self):
        r=detect([(120,120,0),(160,160,0)])
        self.assertGreater(len(r["turns"][0]["textRaw"]),24)
        self.assertTrue(all(t["speakerId"] is None for t in r["turns"]))
        self.assertTrue(all("speaker_unresolved" in t["reviewFlags"] for t in r["turns"]))

    def test_typewriter_keeps_every_raw_variant(self):
        def progressive(roi,kind):
            code=int(roi[0,0])
            return {"text":"A" if kind=="name" else {40:"H",80:"Hello",120:"Hello there"}[code],"confidence":99}
        r=p.detect(frames([(40,40,0),(40,80,0),(40,120,0)]),
                   [0,.04,.08],.12,REGIONS,progressive,NAMES)
        self.assertEqual(len(r["turns"]),1)
        self.assertEqual(r["turns"][0]["textRaw"],"Hello there")
        self.assertEqual([s["textOCR"]["text"] for s in r["visualSpans"]],["H","Hello","Hello there"])
        self.assertIn("prefix_growth_needs_review",r["turns"][0]["reviewFlags"])

    def test_motion_independent(self):
        r=detect([(40,40,0),(40,40,80),(40,40,160),(40,40,160)])
        self.assertEqual(len(r["turns"]),1)
        self.assertEqual(len(r["visualChangeCandidates"]),1)
        self.assertIsNone(r["visualChangeCandidates"][0]["description"])
        self.assertEqual(r["actions"],[])
    def test_subtitle_profile_preserves_blank_and_short_runs(self):
        layout={"name":[0,0,10,10],"body":[0,10,10,10],
                "inkCountRange":[1,100],"minVisibleFrames":2,"sampleEveryFrames":1}
        def pictures():
            for active in [False,True,True,False,True,False]:
                f=np.full((20,10),255,np.uint8)
                if active:f[10:18,2:8]=0
                yield f
        def fake_read(image,kind):
            return {"text":"A" if kind=="name" else "long synthetic sentence","confidence":90}
        r=p.subtitle_runs(pictures(),[i*.04 for i in range(6)],.24,layout,fake_read,NAMES)
        self.assertEqual(len(r["turns"]),2)
        self.assertIn("short_visual_span",r["turns"][1]["reviewFlags"])
        self.assertEqual(sum(s["endFrameExclusive"]-s["startFrame"] for s in r["visualSpans"]),6)
        self.assertIsNone(r["dialogueCompleteness"])

    def test_subtitle_name_retry_does_not_guess_conflicting_ids(self):
        f=np.full((20,10),220,np.uint8);f[10:18,2:8]=0
        layout={"name":[0,0,10,10],"body":[0,10,10,10],"inkCountRange":[1,100]}
        candidates=iter(["unknown","A","B"])
        def fake_read(image,kind):
            return {"text":"sentence" if kind=="text" else next(candidates),"confidence":90}
        r=p.subtitle_runs(iter([f,f]),[0,.04],.08,layout,fake_read,NAMES)
        self.assertIsNone(r["turns"][0]["speakerId"])
        self.assertEqual(r["turns"][0]["speakerRaw"],"unknown")
        self.assertIn("speaker_ocr_retry",r["turns"][0]["reviewFlags"])
        self.assertEqual(len(r["visualSpans"][0]["speakerOCRAlternatives"]),2)

    def test_audio_disagreement_and_unmatched(self):
        r=detect([(40,40,0),(40,40,0),(0,0,0),(0,0,0)])
        p.attach_audio(r,[{"start":0,"end":.05,"text":"Wrong"},{"start":.09,"end":.15,"text":"Other"}])
        self.assertEqual(r["turns"][0]["textRaw"],"First")
        self.assertEqual(r["turns"][0]["audioComparison"]["status"],"needs_review")
        self.assertEqual(len(r["audioReview"]["unmatched"]),1)
    def test_transition_kept_but_does_not_mask_missing_audio(self):
        r=detect([(40,40,0),(0,0,0)])
        p.classify_review_candidates(r)
        self.assertTrue(r["turns"][0]["reviewOnly"])
        p.attach_audio(r,[{"start":0,"end":.03,"text":"Speech"}])
        self.assertEqual(r["turns"][0]["audioComparison"]["status"],"transition_review")
        self.assertEqual(len(r["audioReview"]["unmatched"]),1)

    def test_coarse_audio_span_not_duplicated_across_turns(self):
        r=detect([(40,40,0),(80,80,0)])
        audio=[{"start":0,"end":.08,"text":"FirstSecond"}]
        p.attach_audio(r,audio)
        self.assertEqual([t["audioComparison"]["status"] for t in r["turns"]],
                         ["ambiguous_overlap","ambiguous_overlap"])
        self.assertTrue(all(t["audioComparison"]["similarity"] is None for t in r["turns"]))
        audio[0]["words"]=[{"start":0,"end":.04,"text":"First"},
                            {"start":.04,"end":.08,"text":"Second"}]
        p.attach_audio(r,audio)
        self.assertEqual([t["audioComparison"]["status"] for t in r["turns"]],
                         ["candidate_agreement","candidate_agreement"])

    def test_native_refinement_keeps_ocr_and_conflicts(self):
        layout={"crop":[0,0,20,40],"size":[10,20],"name":[0,0,10,10],
                "body":[0,10,10,10],"inkCountRange":[1,100]}
        f=np.full((20,10),220,np.uint8);f[10:18,2:8]=0
        def first(image,kind):
            return {"text":"A" if kind=="name" else "old","confidence":90}
        r=p.subtitle_runs(iter([f]*10),[i*.04 for i in range(10)],.4,layout,first,NAMES)
        def refined(image,kind):
            return {"text":"B" if kind=="name" else "new","confidence":90}
        frame=r["turns"][0]["sourceFrame"]
        p.native_frame_alternatives(r,[(frame,np.full((40,20),220,np.uint8))],layout,refined,NAMES)
        t=r["turns"][0]
        self.assertEqual(t["textRaw"],"old")
        self.assertEqual(t["speakerId"],"a")
        self.assertEqual(t["refinedCandidate"]["text"],"new")
        self.assertIsNone(t["refinedCandidate"]["speakerId"])

    def test_partially_unmatched_word_and_mixed_audio(self):
        r=detect([(40,40,0),(0,0,0)])
        a=[{"start":0,"end":.08,"text":"First Other","words":[
            {"start":0,"end":.04,"text":"First"},{"start":.04,"end":.08,"text":"Other"}]}]
        p.attach_audio(r,a,"mixed_recording")
        self.assertEqual(r["audioReview"]["sourceKind"],"mixed_recording")
        self.assertEqual(r["audioReview"]["verification"],"unverified")
        self.assertEqual(len(r["audioReview"]["unmatchedUnits"]),1)
        self.assertEqual(r["audioReview"]["unmatched"],[])

    def test_visual_checkpoint_validates_identity_and_coverage(self):
        r=detect([(40,40,0),(80,80,0)])
        r.update(schemaVersion=1,pilotVideoId=p.PILOT,sourceSha256="abc",config={},ocrLanguage="jpn")
        with tempfile.TemporaryDirectory() as temp:
            path=Path(temp)/"r.json";path.write_text(json.dumps(r))
            self.assertEqual(p.load_visual_checkpoint(path,"abc",{},"jpn")["frameCount"],2)
            with self.assertRaises(ValueError):p.load_visual_checkpoint(path,"changed",{},"jpn")
            r["visualSpans"][0]["startFrame"]=1;path.write_text(json.dumps(r))
            with self.assertRaises(ValueError):p.load_visual_checkpoint(path,"abc",{},"jpn")

    def test_audit_counts_missing_and_mismatch(self):
        r=detect([(40,40,0),(40,40,0),(0,0,0),(0,0,0),(80,80,0),(80,80,0)])
        ref=[{"startSec":0,"endSec":.08,"textRaw":"First","speakerId":"b"},
             {"startSec":.08,"endSec":.16,"textRaw":"Missing","speakerId":"a"},
             {"startSec":.16,"endSec":.24,"textRaw":"Other","speakerId":"b"}]
        a=p.audit(r,ref)
        self.assertEqual(a["missingReferenceIndices"],[1])
        self.assertEqual(a["speakerMismatchTurnIds"],["turn-000001"])
        self.assertEqual(a["textMismatchTurnIds"],["turn-000002"])
        self.assertAlmostEqual(a["detectionRecall"],2/3,places=3)
    def test_count_mismatch_fails(self):
        with self.assertRaises(ValueError):p.detect(frames([(40,40,0)]),[0,.04],.08,REGIONS,reader,NAMES)

    @unittest.skipUnless(all(shutil.which(x) for x in ("ffmpeg","ffprobe","tesseract")),"local tooling not installed")
    def test_real_video_ocr(self):
        if "eng" not in subprocess.check_output(["tesseract","--list-langs"],text=True).splitlines():
            self.skipTest("English OCR data missing")
        with tempfile.TemporaryDirectory() as tmp:
            tmp=Path(tmp);v=tmp/"fixture.mp4"
            font=ImageFont.truetype("DejaVuSans.ttf",36)
            values=[("ALICE","Hello there"),("BOB","How are you today"),("ALICE","Hello there")]
            for i in range(12):
                im=Image.new("L",(640,240),255);d=ImageDraw.Draw(im)
                name,line=values[i//4]
                d.text((15,10),name,font=font,fill=0)
                d.text((15,100),line,font=font,fill=0)
                im.save(tmp/f"{i:03}.png")
            subprocess.run(["ffmpeg","-v","error","-framerate","25","-i",str(tmp/"%03d.png"),
                            "-c:v","libx264","-pix_fmt","yuv420p",str(v)],check=True)
            cfg=tmp/"config.json";out=tmp/"out.json";chars=tmp/"characters.json"
            cfg.write_text(json.dumps({"regions":{"name":[0,0,640,65],"text":[0,80,640,100]}}))
            chars.write_text(json.dumps({"characters":[{"name":"ALICE","id":"a"},{"name":"BOB","id":"b"}]}))
            subprocess.run(["python",str(Path(p.__file__)),"--config",str(cfg),"--out",str(out),
                            "--characters",str(chars),"--lang","eng",str(v)],check=True)
            r=json.loads(out.read_text())
            selected=list(p.native_frames(v,[0,4,11],{"crop":[0,0,640,240]}))
            self.assertEqual([i for i,_ in selected],[0,4,11])
            self.assertEqual(selected[0][1].shape,(240,640))
            self.assertFalse(np.array_equal(selected[0][1],selected[1][1]))
            self.assertEqual(r["frameCount"],12)
            self.assertEqual([t["speakerId"] for t in r["turns"]],["a","b","a"])
            self.assertEqual([t["textRaw"] for t in r["turns"]],[v[1] for v in values])


if __name__=="__main__": unittest.main()
