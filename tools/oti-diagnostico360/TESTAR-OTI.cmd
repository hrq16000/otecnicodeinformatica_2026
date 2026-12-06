@echo off
setlocal
title OTI Diagnostico 360 - Autoverificacao
cd /d "%~dp0"
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -STA -ExecutionPolicy Bypass -File "%~dp0OTI-Diagnostico.ps1" -SelfTest
set "rc=%errorlevel%"
if not "%rc%"=="0" (
  echo.
  echo FALHA na autoverificacao.
) else (
  echo.
  echo Autoverificacao concluida. Nao houve leitura de disco fisico.
)
pause
exit /b %rc%
