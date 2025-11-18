# PowerShell Setup Script for Project B - Enhanced Image Panel

Write-Host "Setting up Project B - Enhanced Image Panel..." -ForegroundColor Cyan

# Check Node.js installation
try {
    $nodeVersion = node -v
    Write-Host "Node.js version: $nodeVersion" -ForegroundColor Green
    
    $versionNumber = [int]($nodeVersion -replace 'v(\d+)\..*', '$1')
    if ($versionNumber -lt 16) {
        Write-Host "Error: Node.js version 16 or higher is required. Current version: $nodeVersion" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "Error: Node.js is not installed. Please install Node.js v16+ from https://nodejs.org/" -ForegroundColor Red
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

# Build Next.js app
Write-Host "Building Next.js application..." -ForegroundColor Cyan
npm run build

Write-Host ""
Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "To run the application:" -ForegroundColor Yellow
Write-Host "  npm run dev"
Write-Host "  Then open http://localhost:3000"
Write-Host ""
Write-Host "To run tests:" -ForegroundColor Yellow
Write-Host "  bash run_tests.sh"
Write-Host ""
