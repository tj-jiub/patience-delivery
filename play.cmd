@echo off
cd /d "%~dp0"
if not exist node_modules call npm ci
call npm run build
start "" http://localhost:5250
call npm run preview
