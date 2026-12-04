@echo off
setlocal
title OTI Diagnostico 360 - Coleta passiva
cd /d "%~dp0"
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -STA -ExecutionPolicy Bypass -File "%~dp0OTI-Diagnostico.ps1" -Collect
set "rc=%errorlevel%"
if not "%rc%"=="0" echo Falha na coleta. Confira o LEIA-ME.md.
pause
exit /b %rc%
