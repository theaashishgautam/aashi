@echo off
cd /d "%~dp0"
if not exist "dist\index.html" (
  call npm.cmd run build
)
node electron\launch.cjs
