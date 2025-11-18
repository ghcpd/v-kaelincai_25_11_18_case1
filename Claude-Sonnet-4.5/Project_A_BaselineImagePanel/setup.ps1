# PowerShell Setup Script for Project A - Baseline Image Panel

Write-Host "Setting up Project A - Baseline Image Panel..." -ForegroundColor Cyan

# Check Node.js installation
try {
    $nodeVersion = node -v
    Write-Host "Node.js version: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "Error: Node.js is not installed. Please install Node.js v16+ from https://nodejs.org/" -ForegroundColor Red
    exit 1
}

# Check Python installation
try {
    $pythonVersion = python --version
    Write-Host "Python version: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "Error: Python is not installed. Please install Python 3.7+ from https://python.org/" -ForegroundColor Red
    exit 1
}

# Install Node dependencies
Write-Host "Installing Node.js dependencies..." -ForegroundColor Cyan
npm install

# Install Playwright browsers
Write-Host "Installing Playwright browsers..." -ForegroundColor Cyan
npx playwright install chromium

# Create directories
Write-Host "Creating directories..." -ForegroundColor Cyan
New-Item -ItemType Directory -Force -Path results | Out-Null
New-Item -ItemType Directory -Force -Path logs | Out-Null
New-Item -ItemType Directory -Force -Path tests\test_assets | Out-Null

Write-Host ""
Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "To run the application:" -ForegroundColor Yellow
Write-Host "  python -m http.server 3000"
Write-Host "  Then open http://localhost:3000"
Write-Host ""
Write-Host "To run tests:" -ForegroundColor Yellow
Write-Host "  bash run_tests.sh"
Write-Host ""
