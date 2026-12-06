@echo off
setlocal
title OTI Diagnostico 360 - Portatil
cd /d "%~dp0"
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -STA -ExecutionPolicy Bypass -File "%~dp0OTI-Diagnostico.ps1"
set "rc=%errorlevel%"
if not "%rc%"=="0" (
  echo.
  echo Nao foi possivel iniciar. Confira o arquivo LEIA-ME.md.
  pause
)
exit /b %rc%
