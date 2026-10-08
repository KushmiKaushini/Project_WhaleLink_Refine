@echo off
setlocal enabledelayedexpansion
title Project WhaleLink - Full-Stack Launcher (Windows)

echo ======================================================================
echo    WhaleLink Maritime Surveillance Platform (Windows Launcher)
echo ======================================================================
echo.

set "PROJECT_ROOT=%~dp0"
cd /d "%PROJECT_ROOT%"

if not exist "%PROJECT_ROOT%logs" mkdir "%PROJECT_ROOT%logs"
if not exist "%PROJECT_ROOT%data" mkdir "%PROJECT_ROOT%data"

:: Check CLI flags for Docker mode
if /i "%~1"=="--docker" goto RUN_DOCKER
if /i "%~1"=="-d" goto RUN_DOCKER

:: Step 1: Virtual Environment
echo [1/6] Checking Python Virtual Environment...
if exist "%PROJECT_ROOT%.venv\Scripts\activate.bat" (
    call "%PROJECT_ROOT%.venv\Scripts\activate.bat"
    echo   [OK] Activated .venv
) else if exist "%PROJECT_ROOT%venv\Scripts\activate.bat" (
    call "%PROJECT_ROOT%venv\Scripts\activate.bat"
    echo   [OK] Activated venv
) else (
    echo   Creating virtual environment .venv ...
    python -m venv "%PROJECT_ROOT%.venv"
    call "%PROJECT_ROOT%.venv\Scripts\activate.bat"
    echo   [OK] Created and activated .venv
)

python --version
echo.

:: Step 2: Python Dependencies
echo [2/6] Checking Python dependencies...
python -m pip install -r "%PROJECT_ROOT%requirements.txt" --quiet --disable-pip-version-check
echo   [OK] Python dependencies verified.
echo.

:: Step 3: Frontend Dependencies
echo [3/6] Checking Frontend npm dependencies...
if not exist "%PROJECT_ROOT%dashboard\node_modules" (
    echo   Installing dashboard npm dependencies...
    cd /d "%PROJECT_ROOT%dashboard"
    call npm install --silent
    cd /d "%PROJECT_ROOT%"
    echo   [OK] Frontend dependencies installed.
) else (
    echo   [OK] dashboard\node_modules already exists.
)
echo.

:: Step 4: Port Cleanup (8000 and 5173)
echo [4/6] Reclaiming ports 8000 and 5173 if busy...
for %%P in (8000 5173) do (
    for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":%%P " ^| findstr "LISTENING"') do (
        if not "%%a"=="" (
            echo   Freeing port %%P ^(PID %%a^)...
            taskkill /F /PID %%a >nul 2>&1
        )
    )
)
echo   [OK] Ports cleared.
echo.

:: Step 5: Database Implementation Check
echo [5/6] Checking Database on device...
python -c "import os, sqlite3, sys; p = os.path.join(r'%PROJECT_ROOT%', 'data', 'whalelink.db'); sys.exit(0 if os.path.isfile(p) and os.path.getsize(p) > 0 and len([r[0] for r in sqlite3.connect(p).cursor().execute('SELECT name FROM sqlite_master') if r[0] in ('vessel_positions','whale_sightings','risk_sectors','collision_alerts_log','speed_directives')]) >= 5 else 1)" >nul 2>&1
if errorlevel 1 (
    echo   Database not implemented on device -- implementing schema and seeding data...
    python -m backend.db.init_db > "%PROJECT_ROOT%logs\db_init.log" 2>&1
    if errorlevel 1 (
        echo   [WARN] Database implementation had warnings -- check logs\db_init.log
    ) else (
        echo   [OK] Database successfully implemented on device.
    )
) else (
    echo   [OK] Database already implemented on device (%PROJECT_ROOT%data\whalelink.db).
)
echo.

:: Step 6: Launch Services
echo [6/6] Launching Services...
start "WhaleLink Backend (FastAPI)" cmd /k "cd /d %PROJECT_ROOT% && python -m uvicorn backend.api.main:app --host 0.0.0.0 --port 8000 --reload"
timeout /t 3 /nobreak >nul

start "WhaleLink Frontend (Vite)" cmd /k "cd /d %PROJECT_ROOT%dashboard && npm run dev"

echo.
echo ======================================================================
echo    WhaleLink is running!
echo    - Dashboard: http://localhost:5173
echo    - API Docs:  http://localhost:8000/docs
echo ======================================================================
echo Close the individual terminal windows to stop the services.
pause
goto :eof

:RUN_DOCKER
echo ======================================================================
echo    Launching WhaleLink with Docker Compose
echo ======================================================================
echo.
docker --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Docker CLI is not installed or not in PATH.
    echo Please install Docker Desktop and start it.
    pause
    exit /b 1
)

if not exist "%PROJECT_ROOT%.env" (
    if exist "%PROJECT_ROOT%.env.sample" (
        echo Copying .env.sample to .env...
        copy "%PROJECT_ROOT%.env.sample" "%PROJECT_ROOT%.env" >nul
    )
)

echo Starting Docker Compose stack (PostGIS + Backend + Dashboard)...
echo Dashboard: http://localhost:3000
echo API Docs:  http://localhost:8000/docs
echo PostGIS:   localhost:5432
echo.
docker compose up --build
goto :eof
