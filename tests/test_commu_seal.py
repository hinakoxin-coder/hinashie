import sys,unittest,copy
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
from commu_seal import attach_dialogue

class OriginalReaderTest(unittest.TestCase):
    def test_source_binding_and_idempotence(self):
        ep={"id":"test","recording":{"id":"episode-1","turns":[{"id":"t-1","speakerId":"a","fingerprint":"a"*16,"summary":"要約"}]}}
        payload={"schemaVersion":1,"episodeId":"test","recordingId":"episode-1","turns":[{"id":"t-1","speakerId":"a","fingerprint":"a"*16,"text":"画面の原文"}]}
        self.assertTrue(attach_dialogue(ep,payload))
        self.assertEqual(ep["recording"]["turns"][0]["text"],"画面の原文")
        original=copy.deepcopy(ep)
        self.assertFalse(attach_dialogue(ep,payload))
        self.assertEqual(original,ep)
        payload["turns"][0]["speakerId"]="b"
        with self.assertRaises(ValueError):attach_dialogue(ep,payload)
        payload["turns"][0]["speakerId"]="a"
        payload["turns"][0]["text"]="別の文"
        with self.assertRaises(ValueError):attach_dialogue(ep,payload)
