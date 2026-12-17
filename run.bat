@echo off
setlocal
if /I "%~1"=="test" (
    node --test
    exit /b
)
node "%~dp0src\cli.js" %*
