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

    def test_recovery_limits_and_preserves_original_order(self):
        from unittest.mock import patch
        from commu_ffmpeg import recover_samples,recovery_windows
        first=(0.,.5,None,None);third=(2.,2.5,None,None);second=(1.,1.5,None,None)
        gaps=[{"startSec":1.,"endSec":1.5},{"startSec":1.5,"endSec":2.}]
        with patch("commu_ffmpeg.scan",return_value=[second]) as scan:
            merged,report=recover_samples("test.mp4",[first,third],gaps,0,3,4)
        self.assertEqual(merged,[(first,False),(second,True),(third,False)])
        scan.assert_called_once_with("test.mp4",8,1.,2.,recovery=True)
        self.assertEqual(report["recoveredCandidates"],1)
        selected,deferred=recovery_windows([{"startSec":0,"endSec":1},{"startSec":5,"endSec":6}],0,7,max_windows=1)
        self.assertEqual(len(selected),1);self.assertEqual(len(deferred),1)
    def test_independent_ocr_only_clears_supported_low_confidence(self):
        from unittest.mock import patch
        from commu_ffmpeg import supplement_flagged
        people=[{"id":"a","name":"甲"}]
        rows=[{"speakerId":"a","privateText":"試験発言","requiresReview":True,"flags":["low_confidence"]},
              {"speakerId":"a","privateText":"別の発言","requiresReview":True,"flags":["recovered_uncovered_interval"]},
              {"speakerId":"a","privateText":"要確認","requiresReview":True,"flags":["low_confidence"]}]
        def alternate(sample):
            text=["試験発言","別の発言","別内容"][sample]
            return {"nameOptions":[{"text":"甲","confidence":99}],"bodyOptions":[{"text":text,"confidence":99}]}
        with patch("commu_ffmpeg.tesseract_ready",return_value=True),patch("commu_ffmpeg.ocr",side_effect=alternate):
            report=supplement_flagged(rows,[0,1,2],people)
        self.assertEqual(report["checked"],3)
        self.assertFalse(rows[0]["requiresReview"])
        self.assertTrue(rows[1]["requiresReview"]);self.assertTrue(rows[2]["requiresReview"])
        self.assertEqual(rows[2]["privateText"],"要確認")

    def test_synthetic_video_recovers_name_less_body(self):
        import shutil,subprocess,tempfile
        from PIL import Image,ImageDraw
        from commu_ffmpeg import scan,recover_samples
        if not shutil.which("ffmpeg") or not shutil.which("ffprobe"):self.skipTest("ffmpeg required")
        with tempfile.TemporaryDirectory() as d:
            root=Path(d);video=root/"test.mp4"
            for i in range(8):
                im=Image.new("RGB",(360,640),"white");draw=ImageDraw.Draw(im)
                for x in range(46,287,12):
                    draw.rectangle((x,499,x+3,514),fill="black")
                    draw.rectangle((x+4,501,x+7,504),fill="black")
                if i>=4:
                    for x in range(38,120,10):draw.rectangle((x,460,x+4,469),fill="black")
                im.save(root/f"{i:02d}.png")
            subprocess.run(["ffmpeg","-v","error","-framerate","4","-i",str(root/"%02d.png"),"-pix_fmt","yuv420p",str(video)],check=True,timeout=30)
            spans=[];primary=scan(video,audit=spans)
            gaps=uncovered(spans,primary,4)
            self.assertTrue(any(g["kind"]=="body_without_name" for g in gaps))
            merged,report=recover_samples(video,primary,gaps,0,2,4)
            self.assertGreater(report["recoveredCandidates"],0)
            self.assertTrue(any(recovered and sample[0]<1 for sample,recovered in merged))
            self.assertEqual([sample for sample,recovered in merged if not recovered],primary)
