#!/bin/bash

echo "Setting up Project B - Improved Image Enhancement Panel..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "Error: Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "Error: Node.js version 18+ is required. Current version: $(node -v)"
    exit 1
fi

# Install dependencies
echo "Installing dependencies..."
npm install

# Create test data directory
mkdir -p test-data

# Create a minimal test image (1x1 pixel JPEG)
echo "Creating test image..."
cat > create_test_image.js << 'EOF'
const fs = require('fs');
const path = require('path');

const testImageDir = path.join(__dirname, 'test-data');
if (!fs.existsSync(testImageDir)) {
  fs.mkdirSync(testImageDir, { recursive: true });
}

// Minimal valid JPEG (1x1 pixel)
const minimalJpeg = Buffer.from(
  '/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/2wBDAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwA/AD8A/9k=',
  'base64'
);

fs.writeFileSync(path.join(testImageDir, 'test-image.jpg'), minimalJpeg);

// Create test text file
fs.writeFileSync(path.join(testImageDir, 'test.txt'), 'This is a test text file, not an image.');

console.log('Test data created successfully!');
EOF

node create_test_image.js
rm create_test_image.js

echo "Setup complete!"
echo ""
echo "To run the development server: npm run dev"
echo "To run tests: ./run_tests.sh"

