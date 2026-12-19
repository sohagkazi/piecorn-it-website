@echo off
cd /d "%~dp0website"
node scripts\build.mjs
if errorlevel 1 goto failed
node scripts\validate-artifact.mjs
if errorlevel 1 goto failed
node scripts\test.mjs
if errorlevel 1 goto failed
node scripts\test-leads.mjs
if errorlevel 1 goto failed
echo All checks passed.
pause
goto end
:failed
echo A check failed. Review the message above.
pause
:end
