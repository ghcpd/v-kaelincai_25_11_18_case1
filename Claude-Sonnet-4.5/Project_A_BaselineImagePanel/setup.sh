#!/bin/bash

# Setup script for Project A - Baseline Image Panel

echo "Setting up Project A - Baseline Image Panel..."

# Check Node.js installation
if ! command -v node &> /dev/null; then
    echo "Error: Node.js is not installed. Please install Node.js v16+ from https://nodejs.org/"
    exit 1
fi

# Check Python installation
if ! command -v python &> /dev/null && ! command -v python3 &> /dev/null; then
    echo "Error: Python is not installed. Please install Python 3.7+ from https://python.org/"
    exit 1
fi

# Install Node dependencies
echo "Installing Node.js dependencies..."
npm install

# Install Playwright browsers
echo "Installing Playwright browsers..."
npx playwright install chromium

# Create directories
echo "Creating directories..."
mkdir -p results
mkdir -p logs
mkdir -p tests/test_assets

echo ""
echo "✅ Setup complete!"
echo ""
echo "To run the application:"
echo "  python -m http.server 3000"
echo "  Then open http://localhost:3000"
echo ""
echo "To run tests:"
echo "  bash run_tests.sh"
echo ""
