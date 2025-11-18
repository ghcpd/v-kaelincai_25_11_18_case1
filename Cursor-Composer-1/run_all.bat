@echo off
REM Windows batch script to run all tests
REM Note: This requires Git Bash or WSL. For best results, use run_all.sh in Git Bash.

echo ==========================================
echo Running All Tests - Project A vs Project B
echo ==========================================
echo.
echo Note: This script requires Node.js and npm.
echo For full functionality, use run_all.sh in Git Bash or WSL.
echo.

REM Check for Node.js
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Error: Node.js is not installed or not in PATH
    exit /b 1
)

REM Create results directory
if not exist results mkdir results
if not exist logs mkdir logs

echo Running Project A tests...
cd Project_A_BaselineImagePanel
if exist setup.sh (
    bash setup.sh
) else (
    call npm install
)
if exist run_tests.sh (
    bash run_tests.sh
) else (
    echo Warning: run_tests.sh not found, skipping Project A tests
)
cd ..

echo.
echo Running Project B tests...
cd Project_B_ImprovedImageEnhancementPanel
if exist setup.sh (
    bash setup.sh
) else (
    call npm install
)
if exist run_tests.sh (
    bash run_tests.sh
) else (
    echo Warning: run_tests.sh not found, skipping Project B tests
)
cd ..

echo.
echo ==========================================
echo Tests completed!
echo ==========================================
echo.
echo For best results on Windows, use Git Bash or WSL to run run_all.sh
echo.

