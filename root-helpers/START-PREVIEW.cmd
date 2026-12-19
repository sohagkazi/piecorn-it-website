@echo off
cd /d "%~dp0website"
node scripts\build.mjs
if errorlevel 1 goto failed
echo Open http://localhost:4173/bn/ in your browser.
node scripts\preview.mjs
goto end
:failed
echo Build failed. Install Node.js 24 or newer and retry.
pause
:end
