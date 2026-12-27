@echo off
cd /d "%~dp0"
if not exist "node_modules" (
    echo Installing frontend packages...
    call npm install
    if errorlevel 1 (
        echo Failed to run npm install.
        pause
        exit /b 1
    )
)
echo Starting React Frontend on http://localhost:5173 ...
call npm run dev
echo.
echo Frontend stopped. Press any key to close...
pause
