import hashlib
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from commu_stage import stage


class StageTests(unittest.TestCase):
    def test_size_checksum_and_reuse(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            file = root / "original"
            file.write_bytes(b"video bytes")
            cache = root / "cache"
            with patch("commu_stage.probe", return_value=(90.0, True)):
                with self.assertRaises(ValueError):
                    stage(file, cache, 99)
                with self.assertRaises(ValueError):
                    stage(file, cache, 11, "0"*32)
                self.assertFalse(list(cache.iterdir()))
                info = stage(file, cache, 11, hashlib.md5(b"video bytes").hexdigest())
                self.assertEqual(stage(file, cache, 11), info)
                self.assertEqual(Path(info["file"]).read_bytes(), file.read_bytes())
                self.assertEqual(len(list(cache.iterdir())), 1)
                Path(info["file"]).write_bytes(b"corrupt")
                with self.assertRaises(ValueError):
                    stage(file, cache, 11)

    def test_public_path_refused(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            file = root / "source"
            file.write_bytes(b"video")
            with self.assertRaises(ValueError):
                stage(file, root / "fukuoka-trip-deploy" / "cache")
