@echo off
title بزنس ناو - شغال
cd /d "%~dp0"

echo ============================================
echo   🏢 بزنس ناو | Business Now
echo   جاري تشغيل الخوادم...
echo ============================================

:: Kill any existing servers
for /f "tokens=5" %%a in ('netstat -ano ^| find ":4000 " ^| find "LISTENING"') do taskkill /F /PID %%a 2>nul
for /f "tokens=5" %%a in ('netstat -ano ^| find ":5173 " ^| find "LISTENING"') do taskkill /F /PID %%a 2>nul

:: Start Express API server in background
echo [1/2] تشغيل خادم API...
start /B "" node server/index.js > server_log.txt 2>&1

:: Wait for Express
:wait1
timeout /t 2 /nobreak >nul
netstat -ano | find ":4000 " | find "LISTENING" >nul 2>&1
if errorlevel 1 goto wait1
echo       ✅ خادم API شغال على http://127.0.0.1:4000

:: Start Vite dev server in background
echo [2/2] تشغيل واجهة المستخدم...
start /B "" npx vite --host 127.0.0.1 --port 5173 > vite_log.txt 2>&1

:: Wait for Vite
:wait2
timeout /t 2 /nobreak >nul
curl -s -o nul http://127.0.0.1:5173/ 2>nul
if errorlevel 1 goto wait2
echo       ✅ واجهة المستخدم شغالة على http://127.0.0.1:5173

echo ============================================
echo   🎉 تم التشغيل بنجاح!
echo   🌐 افتح المتصفح: http://127.0.0.1:5173
echo   📋 سجلات الخادم: server_log.txt
echo ============================================

:: Keep window open
cmd /k
