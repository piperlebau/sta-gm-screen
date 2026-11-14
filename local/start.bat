@echo off
title STA 2e GM Screen
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed.
  echo Install the LTS version from https://nodejs.org and run this file again.
  echo.
  pause
  exit /b 1
)
start "" http://localhost:8080
node "%~dp0server.js"
echo.
pause
