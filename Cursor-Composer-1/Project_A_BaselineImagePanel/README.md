# Project A - Baseline Image Upload Panel

## Overview

This is the baseline version of the image upload application. It provides basic functionality to upload an image and display it without any processing or enhancement features.

## Features

- Simple image upload interface
- Display uploaded image as-is
- Basic file input handling

## Limitations (Baseline Issues)

- No image processing or enhancement
- Minimal UI structure and styling
- No loading states or progress indicators
- No error handling for invalid files
- No accessibility features (keyboard navigation, ARIA labels)
- Not responsive across different screen sizes
- No comparison or multiple view modes

## Installation

1. Ensure Node.js 18+ is installed
2. Run the setup script:
   ```bash
   chmod +x setup.sh
   ./setup.sh
   ```

Or manually:
```bash
npm install
npx playwright install chromium
```

## Running the Application

Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Running Tests

Execute the test suite:
```bash
chmod +x run_tests.sh
./run_tests.sh
```

Or manually:
```bash
npm run test
```

## Test Scenarios

The tests validate:
- Basic upload and display functionality
- File input visibility
- Image rendering after upload

## Project Structure

```
Project_A_BaselineImagePanel/
├── app/
│   ├── page.tsx          # Main page component
│   ├── layout.tsx        # Root layout
│   └── globals.css       # Global styles
├── tests/
│   └── baseline.spec.ts  # Playwright tests
├── test-data/            # Test images and files
├── results/              # Test results
├── logs/                 # Test logs
├── package.json
├── setup.sh
├── run_tests.sh
└── README.md
```

## Common UI/UX Pitfalls (Present in Baseline)

1. **No clear visual hierarchy** - All elements are at the same level
2. **Missing loading feedback** - No indication when processing
3. **No error messages** - Invalid files fail silently
4. **Poor accessibility** - Missing ARIA labels, keyboard navigation
5. **Not responsive** - Layout breaks on mobile devices
6. **No comparison views** - Cannot compare original vs enhanced
7. **Minimal styling** - Basic appearance without modern UI patterns

## Limitations

- Visual verification is done via DOM inspection, not pixel-perfect comparison
- Test images are minimal (1x1 pixel) for automated testing
- Error handling is basic and may not cover all edge cases

