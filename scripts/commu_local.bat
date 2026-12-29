@echo off
setlocal
chcp 65001 >nul
set "PYDIR=%LOCALAPPDATA%\Hatsuboshi\commu-env"
set "RESULT=%LOCALAPPDATA%\Hatsuboshi\review"
if not exist "%RESULT%" mkdir "%RESULT%"
if not exist "%PYDIR%\Scripts\python.exe" (
  py -3.11 -m venv "%PYDIR%" || goto fail
)
set "PY=%PYDIR%\Scripts\python.exe"
"%PY%" -c "import cv2,numpy" 2>nul
if errorlevel 1 (
  "%PY%" -m pip install opencv-python numpy || goto fail
)
set "MOV=%~1"
if not defined MOV for /f "usebackq delims=" %%F in (`powershell.exe -NoProfile -STA -Command "Add-Type -AssemblyName System.Windows.Forms; $d=New-Object System.Windows.Forms.OpenFileDialog; $d.Filter='Video|*.mp4;*.mov;*.mkv;*.avi'; if($d.ShowDialog() -eq 'OK'){$d.FileName}"`) do set "MOV=%%F"
if not defined MOV exit /b 0
echo 名前欄を除き、台詞の本文が入る範囲全体を囲んで Enter を押してください。
"%PY%" "%~dp0commu_local.py" "%MOV%" --seconds 120 --out "%RESULT%\review-%RANDOM%-%RANDOM%.json" || goto fail
explorer.exe "%RESULT%"
exit /b 0
:fail
echo 入力ファイルと Python 3.11 を確認してください。
pause
exit /b 1
