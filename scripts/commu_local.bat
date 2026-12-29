@echo off
setlocal
chcp 65001 >nul
set "BASE=%LOCALAPPDATA%\Hatsuboshi"
set "PYDIR=%BASE%\commu-env"
set "RESULT=%BASE%\transcripts"
set "TESSDATA_PREFIX=%BASE%\tessdata"
if not exist "%RESULT%" mkdir "%RESULT%"
if not exist "%TESSDATA_PREFIX%" mkdir "%TESSDATA_PREFIX%"
if not exist "%PYDIR%\Scripts\python.exe" (
  py -3.11 -m venv "%PYDIR%" || goto fail
)
set "PY=%PYDIR%\Scripts\python.exe"
"%PY%" -c "import cv2,numpy" 2>nul
if errorlevel 1 (
  "%PY%" -m pip install opencv-python numpy || goto fail
)
where tesseract.exe >nul 2>&1
if errorlevel 1 if not exist "%ProgramFiles%\Tesseract-OCR\tesseract.exe" (
  echo 初回のみ Tesseract OCR をインストールします。
  winget install --id UB-Mannheim.TesseractOCR --exact --accept-package-agreements --accept-source-agreements || goto fail
)
if exist "%ProgramFiles%\Tesseract-OCR\tesseract.exe" set "COMMU_TESSERACT=%ProgramFiles%\Tesseract-OCR\tesseract.exe"
if not exist "%TESSDATA_PREFIX%\jpn.traineddata" (
  if exist "%~dp0tessdata\jpn.traineddata" (
    copy /y "%~dp0tessdata\jpn.traineddata" "%TESSDATA_PREFIX%\jpn.traineddata" >nul || goto fail
  ) else (
    echo 初回のみ日本語OCRモデルを取得します。
    powershell.exe -NoProfile -Command "$ErrorActionPreference='Stop'; $p=Join-Path $env:TESSDATA_PREFIX 'jpn.traineddata.tmp'; Invoke-WebRequest -Uri 'https://raw.githubusercontent.com/tesseract-ocr/tessdata_fast/main/jpn.traineddata' -OutFile $p; if((Get-FileHash $p -Algorithm SHA256).Hash -ne '1f5de9236d2e85f5fdf4b3c500f2d4926f8d9449f28f5394472d9e8d83b91b4d'){Remove-Item $p; throw 'Model hash changed'}; Move-Item $p (Join-Path $env:TESSDATA_PREFIX 'jpn.traineddata')" || goto fail
  )
)
set "MOV=%~1"
if not defined MOV for /f "usebackq delims=" %%F in (`powershell.exe -NoProfile -STA -Command "Add-Type -AssemblyName System.Windows.Forms; $d=New-Object System.Windows.Forms.OpenFileDialog; $d.Filter='Video|*.mp4;*.mov;*.mkv;*.avi'; if($d.ShowDialog() -eq 'OK'){$d.FileName}"`) do set "MOV=%%F"
if not defined MOV exit /b 0
set "LAYOUT=%BASE%\dialogue-layout.json"
set "PREVIEW=8"
if not exist "%LAYOUT%" (
  echo 台詞が表示されている時刻を秒で入力してください。省略は8秒。
  set /p "PREVIEW=表示時刻: "
  echo 先に本文全体、次に話者名欄を囲んで Enter を押してください。
)
echo 動画全体を文字起こしします。APIキーもOllamaも不要です。
"%PY%" "%~dp0commu_local.py" "%MOV%" --transcript --seconds 0 --preview-second "%PREVIEW%" --layout "%LAYOUT%" --out "%RESULT%\transcript-%RANDOM%-%RANDOM%.json" || goto fail
explorer.exe "%RESULT%"
exit /b 0
:fail
echo セットアップまたは文字起こしに失敗しました。表示されたエラーを確認してください。
pause
exit /b 1
