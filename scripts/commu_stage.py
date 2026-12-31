#!/usr/bin/env python3
"""Stage a completed authorized recording download into a private reusable cache.
Works with browser downloads, Drive sync, and local exports; never reads browser credentials.
"""
import argparse
import hashlib
import json
import os
import tempfile
from pathlib import Path
from commu_source import probe


def stage(source, cache, expected_size=None, expected_md5=None):
    source = Path(source).resolve(strict=True)
    cache = Path(cache).resolve()
    if "fukuoka-trip-deploy" in cache.parts or any((p / ".git").exists() for p in (cache, *cache.parents)):
        raise ValueError("Recording cache must be outside site and Git")
    cache.mkdir(parents=True, exist_ok=True)
    initial = source.stat()
    if not source.is_file() or initial.st_size <= 0 or (expected_size is not None and initial.st_size != expected_size):
        raise ValueError("Incomplete recording or unexpected byte count")
    duration, audio = probe(source)
    sha = hashlib.sha256()
    md5 = hashlib.md5(usedforsecurity=False)
    fd, temp = tempfile.mkstemp(prefix=".incoming-", dir=cache)
    try:
        with os.fdopen(fd, "wb") as output, source.open("rb") as input_:
            count = 0
            while chunk := input_.read(8 * 1024 * 1024):
                count += len(chunk)
                sha.update(chunk)
                md5.update(chunk)
                output.write(chunk)
            output.flush()
            os.fsync(output.fileno())
        if source.stat().st_mtime_ns != initial.st_mtime_ns or count != initial.st_size:
            raise ValueError("Recording changed during staging")
        if expected_md5 is not None and md5.hexdigest().lower() != expected_md5.lower():
            raise ValueError("Recording checksum mismatch")
        digest = sha.hexdigest()
        final = cache / (digest + ".mp4")
        if final.exists():
            with final.open("rb") as existing:
                check = hashlib.file_digest(existing, "sha256").hexdigest()
            if check != digest:
                raise ValueError("Cached recording is corrupt")
        else:
            os.replace(temp, final)
        return {"file": str(final), "size": count, "sha256": digest, "md5": md5.hexdigest(),
                "durationSeconds": duration, "hasAudio": audio}
    finally:
        Path(temp).unlink(missing_ok=True)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("file", type=Path)
    p.add_argument("--cache", type=Path, required=True)
    p.add_argument("--expected-size", type=int)
    p.add_argument("--expected-md5")
    a = p.parse_args()
    print(json.dumps(stage(a.file, a.cache, a.expected_size, a.expected_md5), ensure_ascii=False))


if __name__ == "__main__":
    main()
