@echo off
title TCF B2 study pack
cd /d "%~dp0app"
if not exist node_modules (
  echo Installing once, this takes a minute...
  call npm install || (pause & exit /b 1)
)
node node_modules\vite\bin\vite.js --open
