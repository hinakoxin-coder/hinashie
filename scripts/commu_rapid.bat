@echo off
setlocal
chcp 65001 >nul
set "BASE=%LOCALAPPDATA%\Hatsuboshi"
set "ENV=%BASE%\rapid-env"
set "OUT=%BASE%\transcripts"
if not exist "%OUT%" mkdir "%OUT%"
where ffmpeg.exe >nul 2>&1 || goto missing
where ffprobe.exe >nul 2>&1 || goto missing
if not exist "%ENV%\Scripts\python.exe" py -3.11 -m venv "%ENV%" || goto fail
set "PY=%ENV%\Scripts\python.exe"
"%PY%" -c "import rapidocr,onnxruntime,cv2,numpy,PIL; from importlib.metadata import version; assert version('rapidocr')=='3.10.1'" 2>nul
if errorlevel 1 "%PY%" -m pip install -r "%~dp0commu_rapid_requirements.txt" || goto fail
set "MOV=%~1"
if not defined MOV for /f "usebackq delims=" %%F in (`powershell.exe -NoProfile -STA -Command "Add-Type -AssemblyName System.Windows.Forms; $d=New-Object System.Windows.Forms.OpenFileDialog; $d.Filter='Video|*.mp4;*.mov;*.mkv;*.avi'; if($d.ShowDialog() -eq 'OK'){$d.FileName}"`) do set "MOV=%%F"
if not defined MOV exit /b 0
set "NAME=transcript-%RANDOM%-%RANDOM%"
"%PY%" "%~dp0commu_ffmpeg.py" "%MOV%" "%OUT%\%NAME%.json" --backend rapid --transcript --review-dir "%OUT%\%NAME%-review" || goto fail
explorer.exe "%OUT%"
exit /b 0
:missing
echo FFmpeg and ffprobe must be available on PATH.
pause
exit /b 1
:fail
echo Setup or recognition failed. See the error above.
pause
exit /b 1
