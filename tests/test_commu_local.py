import importlib.util
import unittest
from pathlib import Path
import tempfile
try:
    import cv2
    import numpy as np
except ImportError:
    raise unittest.SkipTest('optional local video dependencies')
spec=importlib.util.spec_from_file_location('local',Path(__file__).resolve().parents[1]/'scripts/commu_local.py')
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)


class LocalVideo(unittest.TestCase):
    def test_same_speaker_typewriter_and_transition(self):
        with tempfile.TemporaryDirectory() as d:
            path=Path(d)/'fixture.avi'
            out=cv2.VideoWriter(str(path),cv2.VideoWriter_fourcc(*'MJPG'),12,(512,192))
            self.assertTrue(out.isOpened())
            for n in range(72):
                f=np.full((192,512,3),245,np.uint8)
                f[:90]=n*3
                line=['SHORT REPLY','SECOND THOUGHT','NEXT QUESTION'][n//24]
                cv2.putText(f,line[:3+n%24],(10,155),cv2.FONT_HERSHEY_SIMPLEX,1,(0,0,0),2)
                out.write(f)
            out.release()
            rows=m.scan(path,(0,.5,1,1),0)['candidates']
            self.assertEqual([r['startSec'] for r in rows],[0,2,4])
            self.assertTrue(all(r['reviewHold'] for r in rows))
            self.assertEqual(len(m.scan(path,(0,.5,1,1),4)['candidates']),2)
    def test_blank(self):
        self.assertEqual(list(m.segments([(0,np.zeros((5,5),bool))])),[])
