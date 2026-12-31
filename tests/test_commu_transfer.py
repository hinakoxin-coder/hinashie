import hashlib
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock,patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
from commu_transfer import ApiDestination, SyncDestination, run_transfer

class TransferTests(unittest.TestCase):
    def test_queue_failure_and_reuse(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d);source=p/"video.mp4";source.write_bytes(b"source")
            folder=p/"sync";folder.mkdir()
            jobs=[{"videoId":"testing0001"},{"videoId":"testing0002","file":str(source)}]
            with patch("commu_stage.probe",return_value=(1.0,False)):
                first=run_transfer(jobs,p/"cache",SyncDestination(folder))
                second=run_transfer(jobs,p/"cache",SyncDestination(folder))
            self.assertEqual(first[0]["errorType"],"PermissionError")
            self.assertEqual(first[1]["status"],"sync_folder_ready")
            self.assertEqual(first,second)
            self.assertEqual(len(list(folder.iterdir())),1)
    def test_api_verified_and_reuse(self):
        svc=Mock();files=svc.files.return_value
        info={"file":"/tmp/file.mp4","size":8,"sha256":"a"*64,"md5":"b"*32}
        meta={"id":"result","size":"8","sha256Checksum":"a"*64}
        files.get.return_value.execute.side_effect=[{"mimeType":"application/vnd.google-apps.folder","capabilities":{"canAddChildren":True}},meta]
        files.list.return_value.execute.side_effect=[{"files":[]},{"files":[meta]}]
        files.create.return_value.next_chunk.return_value=(None,{"id":"result"})
        dest=ApiDestination(svc,"folder",Mock())
        self.assertFalse(dest.put("testing0001",info)["reused"])
        self.assertTrue(dest.put("testing0001",info)["reused"])
        self.assertEqual(files.create.call_count,1)
