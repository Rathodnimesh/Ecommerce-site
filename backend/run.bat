@echo off
cd /d "%~dp0"
if not exist "venv\Scripts\python.exe" (
    echo Creating Python virtual environment...
    python -m venv venv
    if errorlevel 1 (
        echo Failed to create venv. Make sure Python is installed.
        pause
        exit /b 1
    )
)
call venv\Scripts\activate.bat
if not exist "venv\Scripts\uvicorn.exe" (
    echo Installing Python dependencies...
    pip install -r requirements.txt
    if errorlevel 1 (
        echo Failed to install requirements.
        pause
        exit /b 1
    )
)
echo Starting FastAPI Backend on http://localhost:8000 ...
uvicorn main:app --reload --port 8000
echo.
echo Backend stopped. Press any key to close...
pause
