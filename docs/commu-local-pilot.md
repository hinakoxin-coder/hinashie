# コミュ会話取得・海奏ララバイ検証 STEP 02

対象動画 ID `-RXnJy-lTLQ`。この試作は手元の録画で検証する独立した CLI。既存の GitHub Pages、コミュのデータ、定期実行、Gemini 呼び出しは変更しない。入力は利用権限のあるローカル録画を使用する。原文候補や画像、音声はリポジトリに保存・公開しない。

## STEP 01 で確認した問題

既存の保存処理は20秒に最大1件、1分に最大3件、24文字以内に原文候補を制限していた。保存済み海奏ララバイには80件の発言観察があるうち12件しか原文候補がなく、完全な映像照合はできていない。処理時間の網羅と発言取得の網羅を区別する。

## 実装内容

- FFprobe による全フレームの表示時刻取得と FFmpeg のフレームレート変換なしの復号。フレーム数の不一致、時刻不明はエラー。
- 名前欄・本文欄を個別に比較する。変化したフレーム区間ごとに OCR。固定秒数でのサンプリングや原文長の制限はない。全区間の観察記録と不明・空欄を保持する。
- 正規化は比較にだけ用いる。名前の完全一致を既存キャラ辞書で解決し、未知・複数候補は保留する。音声の名前だけで人物を置き換えない。
- 字幕の段階的表示候補は元の OCR 観察をすべて残して一つにまとめ、要確認フラグを付ける。空欄を挟んだ同一発言は別発言として保持する。連続した全く同一の表示は区別できない可能性がある。
- 音声は独立した時刻付き発話データを照合する。任意でローカルの faster-whisper を利用できる。音声は録画と同じ時刻基準のセリフのみのものを使用する。歌詞や楽曲を抽出しない。モデルの自動ダウンロードは行わない。
- 動作欄はセリフから独立する。モーション変化候補の時刻は保存するが、ジェスチャーや表情を自動で断定しない。描写の確定は次工程。
- 独立して確認した参照会話リストとの順序付き1対1時刻照合で、欠落・過剰検出・文字不一致・話者不一致を出す。OCR 信頼値やフレーム数を発言網羅率として扱わない。

## 実行

Python 3.10 以上、NumPy、Pillow、FFmpeg/FFprobe、Tesseract と日本語学習データ（jpn）が必要。音声照合を実際にローカルで動かす場合は、さらに faster-whisper と、事前に取得済みのローカルモデルが必要。GPU 向け環境構築は使用マシンの CUDA 対応に合わせる。通常の OCR は GPU・API キー不要。

まず録画の解像度と、複数場面の名前欄・本文欄・任意の動作領域が一致していることを目視で確認する。座標は元フレームのピクセルで `[x, y, width, height]`。下記は架空の640×240フレーム用の値であり、実動画用の値ではない。局面ごとに UI が切り替わる録画は設定を再検討する。

```json
{
  "regions": {
    "name": [0, 0, 640, 65],
    "text": [0, 80, 640, 100]
  },
  "changeFraction": 0.003,
  "motionFraction": 0.015
}
```

Windows PowerShell（録画、設定、出力は任意の実パスに置換）:

```powershell
python scripts/commu_local_pilot.py "D:\\CommuPrivate\\recording.mp4" --config "D:\\CommuPrivate\\regions.json" --out "D:\\CommuPrivate\\pilot.json"
```

出力は新規ファイルで、リポジトリ外に保存する。日本語 OCR がインストールされていない場合は明示的に失敗する。

`--audio-json` は `start`, `end`, `text` を持つ独立音声区間の JSON 配列。セリフ音声のみ、秒単位で映像の先頭基準。代わりに `--speech-audio` と `--whisper-model` で同じ時刻基準のセリフ音声とローカルモデルを指定可能。音声区間の本文は照合にのみ使い出力にコピーしない。

`--reference` は独立して目視確認した会話の配列（`startSec`, `endSec`, `speakerId`, `textRaw`）。同じ事前データから複製しない。全編を対象にして初めて全編の再現率として解釈できる。

## 保存構造と品質

- `visualSpans`: 全フレーム区間、未加工OCR候補、OCR信頼値、話者候補、要確認フラグ。
- `turns`: 会話候補、発言順、開始終了、根拠区間ID。原文・話者の独立確認前は unverified。
- `visualChangeCandidates`: 動きの候補、意味は未確定。
- `actions`: 意味を確認した動作のみの領域（試作では空）。
- `audioReview`: 画面候補に対応しない音声区間。
- `referenceAudit`: 参照がある場合の欠落・過剰・文字・話者の異常一覧。

部分的な OCR 一致や処理時間は完成条件にしない。切り替わりが極めて小さな映像、一時的な表示、字幕欄の背景・位置変化、文字のアニメーション、音声のみの発話は取りこぼす可能性がある。閾値と領域は本編で調整する。音声疑義・話者疑義・動作候補は元映像と照合するまで保留。

## テストと次工程

```sh
python -m unittest discover -s tests -p 'test_commu*.py'
```

架空の短時間発言、繰り返し、長文、段階表示、不明話者、動作と音声の独立性、時刻不一致、参照欠落を検査。FFmpeg で架空の英語会話MP4を作り、実際のOCRで全発言順の取得を確認する。英語の試験は実動画の日本語認識精度を証明しない。

STEP 03 は海奏ララバイの実録画で日本語 OCR、音声、動作、参照評価を行う。全編の真の会話数、文字・話者の再現精度、処理時間、GPU 利用の実測はまだない。公開サイトへの反映や他コミュへの適用はこの時点では行わない。

## STEP 03 — 縦画面録画での字幕検出

許可されたローカル録画に限り、画面解像度に合わせた文字パネルの設定を使える。下記は1440×2560の縦画面用であり、横画面や異なる字幕UIには流用せず調整する。

```json
{
  "regions": {"name": [98,1816,460,76], "text": [112,1924,1188,296]},
  "subtitleProfile": {
    "crop": [88,1800,1280,440],
    "size": [640,220],
    "name": [5,8,230,38],
    "body": [20,66,582,139],
    "ocrBody": [12,62,594,148]
  },
  "speakerLabels": {}
}
```

各フレームの文字領域を走査し、無表示を境に会話候補を区切る。表示が残ったまま文字量が大きく減る場合も候補の境界にする。各区間終盤の候補フレームから文字量の多い画像を選び、全文表示後の認識を狙う。短い区間も要確認候補として残し、不明区間は網羅率に含めない。同じ表示のまま文章が完全に置き換わる場合やフェード中の分割は引き続き検証が必要。

話者名の初回OCRが辞書で解決しないときだけ、同じフレームの別コントラストで再認識する。複数人物に一致する場合は保留し、元の認識結果と代替認識を保存する。個人のゲーム内プレイヤー名は明示的にローカル設定の `speakerLabels` に対応づける。本文は推測で書き換えない。

日本語OCRモデルが標準以外の場所にある場合は `--tessdata-dir` で指定する。OCR以外の外部AI APIは使用しない。縦画面プロファイルでは動きの検出を別工程に残している。音声照合・全話の欠落率は未完了。参考データや録画をGitに追加しない。

### 2026-12-29 pilot regression (海奏ララバイ 第1話)

- Replayed cached cropped frames from the user-supplied recording (16,180 original frames, about 269.94 seconds; held images between cached samples). This is a reproducibility check, not an independent full-frame coverage audit.
- Against 48 previously screen-checked candidates: 54 OCR candidates, 48 time-aligned, 6 extra, 0 reference entries missing by time. Of the aligned candidates, 33 normalized texts matched and 47 speaker IDs matched; 15 text and 1 speaker mismatch remain. 5 of 54 candidate speakers unresolved. No audio or action confirmation in this pass.
- Quality gate remains open: compare extra and mismatched candidates to actual frames, rerun directly on original recording, then validate speech and visual actions separately. Do not publish private dialogue, infer missing text, or enable batch processing from these counts. No paid API was used.
- Standalone language data may lack `configs/tsv`; enable `tessedit_create_tsv=1` explicitly and fail if TSV header is absent. Local regression suite: 52 tests passed.

All six extra candidates lasted exactly one frame (approximately 17 ms); keep them in the audit trail, not as confirmed dialogue.

### STEP 03 照合処理の改善（2026-12-29）

- 0.2 秒未満の候補は暫定的な切替・フェード候補として `reviewOnly` を付与する。原データは削除せず、会話の欠落を判定する際にはその候補だけで音声が対応済みにならないようにした。閾値は品質保証ではない。
- `--refine-ocr` は代表フレームを実解像度で取り直し、2種類の二値化で本文・名前を再認識する。初回と再認識の原文候補はすべて保持する。複数認識結果の一致を候補として示すだけで、正解とは断定しない。話者の辞書一致が衝突するときは未確定。空欄候補から復元できた場合も要確認の別候補にする。
- 音声認識の単語タイムスタンプを活用し、一つの音声区間を複数の発言へそのまま重複割当しない。境界をまたぐ場合、部分的に対応しない場合、音声なしの場合を独立して記録する。画面本文は音声で上書きしない。録画にBGM等が混じる場合は `--audio-source-kind mixed_recording` で未検証の混合音声と明示する。歌詞・楽曲は記録・公開対象外。
- `--resume-visual-json` は動画SHA-256・設定・言語・フレーム区間が一致するローカルチェックポイントから再開する。発言抽出済みの映像を再度全走査しない。新しい出力先を指定する。
- ローカルWhisperはFFmpegでPCM 16kHzを渡し、PyAVのバージョン差による読み込み失敗を回避する。モデルは事前にローカルに取得し、API・課金・自動ダウンロードは使用しない。

### STEP 03 — 画面名と人物ID・動作の分離

`--visual-review-json` は元録画SHA-256で照合した私的な確認記録を読み込む。
各 `observations` は `id`, `turnId`, `sampleTimes`（秒の参照点、昇順）,
`kind`（`screen_label` または `visible_action`）を持つ。
前者は `screenLabel`、後者は `description` を必須とし、
`characterCandidateId` と `note` は任意。人物候補は本文・名前欄のOCRや
既存の話者IDを上書きしない。人物の外見が分かっても画面の呼び名は保持する。
動作は画像に見えた事実のみを別欄に記録し、開始終了時刻や心理を推定しない。
参照点が発言候補の外、未知ID、異なる動画ハッシュの場合はエラーとなる。
確認のない箇所を補完しない。結果の `visualReview.scope` は `sampled_frames_only`。
原録画・実際の台詞・個別確認記録はGitに含めない。

### STEP 03 — 代表フレームの独立した文字照合

`--frame-text-review-json` は同一録画の確認記録を読み込む。各行は
`turnId`, `sourceFrame`, `originalSec`, `status` を持ち、必要に応じて
`screenLabel`, `speakerId`, `textObserved`, `note` を記録する。
代表フレーム番号・発言時刻・録画SHA-256を照合し、人物IDは画面名が辞書で
一意に解決できる場合に限る。文字は `frame_read_candidate` の場合にのみ
保存し、記号、遷移、部分表示、不可読の疑義は保留する。
OCR初回値・再認識値・音声照合結果は上書きせず、独立した確認欄に保存する。

海奏ララバイ第1話の不一致候補11件を代表フレームで確認し、10件は文字候補を
記録、1件は記号の判別を保留した。11件の人物IDは初回OCR解決結果と一致した。
初回OCRと独立した読みの正規化一致は10件中1件にとどまり、対象は
不一致候補に限るため全体の精度指標には使わない。全編の網羅率は未確定。
確認記録は私的な保存先にのみ保持し、Git・公開サイトへ転載しない。
