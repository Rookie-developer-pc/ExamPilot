@echo off
setlocal
cd /d "%~dp0"
set PYTHONUTF8=1
set PYTHONDONTWRITEBYTECODE=1
set "BASE="
if exist "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\selected-framework" set /p BASE=<"%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\selected-framework"
if exist "%BASE%\dependencies\python\python.exe" (
  "%BASE%\dependencies\python\python.exe" -B app\server.py
) else (
  python -B app\server.py
)
if errorlevel 1 pause
