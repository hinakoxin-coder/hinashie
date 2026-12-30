import sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
from commu_seal import attach_dialogue, encode
import os,copy
try:
    import cryptography
except ImportError:
    cryptography=None

@unittest.skipUnless(cryptography,"cryptography is required for private reader")
class SealTest(unittest.TestCase):
    def test_source_binding_and_idempotence(self):
        token=encode(os.urandom(32))
        rows=[{"id":"t-1","speakerId":"a","fingerprint":"a"*16,"summary":"要約"}]
        ep={"id":"test","recording":{"id":"episode-1","turns":rows}}
        payload={"schemaVersion":1,"episodeId":"test","recordingId":"episode-1","turns":[{"id":"t-1","speakerId":"a","fingerprint":"a"*16,"text":"画面の原文"}]}
        self.assertTrue(attach_dialogue(ep,payload,token))
        original=copy.deepcopy(ep)
        self.assertNotIn("画面の原文",str(ep))
        self.assertFalse(attach_dialogue(ep,payload,token))
        self.assertEqual(original,ep)
        with self.assertRaises(ValueError):attach_dialogue(ep,payload,encode(os.urandom(32)))
        payload["turns"][0]["speakerId"]="b"
        with self.assertRaises(ValueError):attach_dialogue(ep,payload,token)
