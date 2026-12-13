@echo off
chcp 65001 >nul
title 思维小馆（关掉这个窗口就停了）
cd /d "%~dp0"
node serve.mjs 8080 --open
echo.
echo 服务已停止。
pause
