@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not defined PORT set PORT=5173

where python >nul 2>nul
if %errorlevel%==0 (
  set PY=python
) else (
  where py >nul 2>nul
  if errorlevel 1 (
    echo Python не знайдено. Встановіть його з python.org і запустіть файл ще раз.
    pause
    exit /b 1
  )
  set PY=py
)

echo PonyUpgrader запускається, зараз відкриється браузер.
echo Не закривайте це вікно, поки граєте.
start "" cmd /c "timeout /t 2 >nul & start http://localhost:%PORT%"
%PY% -m http.server %PORT% --bind 127.0.0.1
pause
