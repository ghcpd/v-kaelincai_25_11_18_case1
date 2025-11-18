#!/bin/bash

# Setup script for Project B - Enhanced Image Panel

echo "Setting up Project B - Enhanced Image Panel..."

# Check Node.js installation
if ! command -v node &> /dev/null; then
    echo "Error: Node.js is not installed. Please install Node.js v16+ from https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 16 ]; then
    echo "Error: Node.js version 16 or higher is required. Current version: $(node -v)"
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

# Build Next.js app
echo "Building Next.js application..."
npm run build

echo ""
echo "✅ Setup complete!"
echo ""
echo "To run the application:"
echo "  npm run dev"
echo "  Then open http://localhost:3000"
echo ""
echo "To run tests:"
echo "  bash run_tests.sh"
echo ""
