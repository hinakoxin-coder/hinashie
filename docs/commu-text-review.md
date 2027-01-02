# Independent body OCR review

Use only provided source video. Do not rewrite or summarize existing screen dialogue. Keep existing speaker assignments, chronology, IDs, and confirmed lines. The second OCR pass only selects rows already flagged for review and keeps a resumable JSONL checkpoint. The layout crop is for 1280×720 gameplay with the matching dialogue box. Do not use it unchanged for other aspect ratios or UI layouts.

Dependencies: Python, numpy, scipy, Pillow, ffmpeg, Tesseract 5, Japanese tessdata_fast model jpn.traineddata (SHA-256 1f5de9236d2e85f5fdf4b3c500f2d4926f8d9449f28f5394472d9e8d83b91b4d, https://github.com/tesseract-ocr/tessdata_fast/blob/main/jpn.traineddata). Model is downloaded separately, not committed.

Prepare held rows as a JSON array of {rec,id,sec,text,speaker}, then:

```sh
python scripts/commu_text_review.py --checkpoint CHECKPOINT --video SPLIT_VIDEO_DIR --tessdata TESSDATA_DIR --held-glob 'held-*.json' --output text-review.jsonl --prefix misuzu --split-seconds 900
python scripts/commu_text_consensus.py text-review.jsonl text-consensus.json
python -m unittest discover -s tests -p '*test.py'
```

Consensus requires two matching high-confidence primary variants, and at least one independent OCR variant matching all lines, ignoring whitespace and width. No changes to text based on consensus. The result is not proof of exact visual transcription. Long repeated punctuation, low confidence, different variants, line omissions, and nonunique candidates remain held. Manual corrections must be read directly from the provided frame. For furigana, keep main text separate from ruby metadata. Never mark a full chapter verified solely on these results.

The 2027-01-02 Misuzu audit records decisions and the remaining rows. Do not repeat accepted rows; resume from remaining IDs. The intermediate OCR results include untrusted alternative strings and should remain private rather than being displayed as dialogue.
