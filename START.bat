@echo off
title Kukurydziad
cd /d "%~dp0"
start "" /b cmd /c "ping -n 3 127.0.0.1 >nul & start "" chrome http://localhost:8075"
node serwer.js
pause
