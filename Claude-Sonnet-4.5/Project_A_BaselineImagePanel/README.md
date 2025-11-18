# Project A - Baseline Image Panel

## Overview
A simple HTML/CSS/JavaScript image upload and display panel. This project serves as the baseline for evaluating UI/UX improvements in image enhancement workflows.

## Features
- ✅ Upload images (JPG, PNG, GIF, WEBP)
- ✅ Display uploaded image
- ✅ File type validation
- ✅ File size validation (max 10MB)
- ✅ Error handling for corrupted/invalid files
- ✅ Basic keyboard accessibility
- ✅ Responsive design
- ❌ No image enhancement
- ❌ No comparison views
- ❌ No loading indicators
- ❌ No retry mechanism

## Technology Stack
- **Frontend**: Vanilla HTML5, CSS3, JavaScript (ES6+)
- **Testing**: Playwright
- **Server**: Python HTTP Server

## Project Structure
```
Project_A_BaselineImagePanel/
├── index.html              # Main HTML file
├── styles.css              # CSS styling
├── script.js               # JavaScript logic
├── package.json            # Node dependencies
├── playwright.config.js    # Playwright configuration
├── run_tests.sh           # Test execution script
├── tests/
│   ├── image-panel.spec.js # Test suite
│   └── test_assets/        # Generated test images
├── results/
│   └── results_pre.json   # Test results
└── logs/
    └── log_pre.txt        # Test logs
```

## Installation

### Prerequisites
- Node.js (v16 or higher)
- Python 3 (for HTTP server)
- Bash (Git Bash on Windows, native on Linux/Mac)

### Setup Steps
```bash
cd Project_A_BaselineImagePanel

# Install Node dependencies
npm install

# Install Playwright browsers
npx playwright install chromium
```

## Running the Application

### Manual Start
```bash
# Start HTTP server
python -m http.server 3000

# Open browser to http://localhost:3000
```

### Using the Application
1. Open the page in your browser
2. Click "Click to Upload Image" button
3. Select an image file (JPG, PNG, GIF, or WEBP)
4. Image will be displayed if valid
5. Error messages will appear for invalid files

## Running Tests

### Run All Tests
```bash
bash run_tests.sh
```

This script will:
1. Install dependencies
2. Set up Playwright browsers
3. Start HTTP server on port 3000
4. Wait for server to be ready
5. Execute Playwright tests
6. Save results to `results/results_pre.json`
7. Save logs to `logs/log_pre.txt`
8. Shut down the server

### Test Output
- **Results**: `results/results_pre.json` (JSON format)
- **Logs**: `logs/log_pre.txt` (text format)

### Manual Test Execution
```bash
# Start server in separate terminal
python -m http.server 3000

# In another terminal, run tests
npx playwright test

# Or run in headed mode to see browser
npx playwright test --headed
```

## Test Scenarios Covered

### Normal Flow (✅ Supported)
- Upload valid JPG image
- Upload valid PNG image
- Display uploaded image
- Empty state guidance

### Error Handling (✅ Supported)
- Invalid file type (TXT, PDF)
- Oversized file (>10MB)
- Corrupted image file

### Accessibility (⚠️ Partial)
- Keyboard navigation to upload button
- Focus indicators
- Basic alt text and ARIA labels

### Responsive Design (✅ Supported)
- Mobile viewport (375px)
- Desktop viewport (1920px)
- No horizontal scroll

### NOT Supported (❌)
- View mode switching (no A/B/A|B views)
- Image enhancement
- Loading indicators
- Retry mechanism for failures
- Advanced keyboard navigation
- Comprehensive screen reader support

## File Validation

### Allowed File Types
- `image/jpeg` (.jpg, .jpeg)
- `image/png` (.png)
- `image/gif` (.gif)
- `image/webp` (.webp)

### File Size Limit
- Maximum: 10MB (10,485,760 bytes)

### Error Messages
- **Invalid type**: "Please upload a valid image file (JPG, PNG, GIF, WEBP)"
- **Too large**: "File size must be less than 10MB"
- **Corrupted**: "Failed to load image. The file may be corrupted."

## Accessibility Features

### Keyboard Support
- Tab to upload button
- Enter/Space to trigger file picker
- Focus visible indicators

### Screen Reader Support
- Alt text on images
- ARIA labels on interactive elements
- ARIA live regions for errors

### Limitations
- No arrow key navigation (single view only)
- Limited ARIA coverage
- No loading state announcements

## Known Issues

1. **No Enhancement**: Only displays original image
2. **Limited Feedback**: No loading indicators
3. **No Retry**: Must manually re-upload on error
4. **Basic Design**: Minimal UI polish
5. **Single View**: Cannot compare or enhance

## Browser Compatibility
- Chrome/Edge (Chromium) ✅
- Firefox ✅
- Safari ✅
- IE11 ❌ (not supported)

## Performance
- Lightweight (~15KB total assets)
- No build process required
- Instant page load
- No framework overhead

## Common Issues

### Port 3000 Already in Use
```bash
# Find process using port 3000
lsof -ti:3000

# Kill process
kill -9 <PID>
```

### Python Not Found
```bash
# Use python3 instead
python3 -m http.server 3000
```

### Tests Fail to Find Server
- Ensure port 3000 is not blocked by firewall
- Check if server started successfully in logs
- Verify localhost resolves correctly

## Development

### Code Style
- ES6+ JavaScript
- Semantic HTML5
- Mobile-first CSS

### Testing Strategy
- End-to-end tests with Playwright
- Real browser testing
- Automated validation of user workflows

## Comparison with Project B

This baseline implementation is compared against Project B (Enhanced) which includes:
- Image enhancement pipeline
- A/B/A|B comparison views
- Loading indicators
- Retry mechanisms
- Advanced accessibility
- Modern React/Next.js architecture

See `compare_report.md` for detailed comparison.

## License
MIT

## Support
For issues or questions, refer to the main project README.
