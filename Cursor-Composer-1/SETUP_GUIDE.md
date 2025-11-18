# Setup Guide

## Quick Start

### For Linux/macOS/Git Bash (Recommended)

1. **Clone or navigate to the project directory**
   ```bash
   cd /path/to/chatWorkspace
   ```

2. **Run all tests**
   ```bash
   chmod +x run_all.sh
   ./run_all.sh
   ```

3. **Or run individual projects**
   ```bash
   # Project A
   cd Project_A_BaselineImagePanel
   chmod +x setup.sh run_tests.sh
   ./setup.sh
   ./run_tests.sh
   
   # Project B
   cd ../Project_B_ImprovedImageEnhancementPanel
   chmod +x setup.sh run_tests.sh
   ./setup.sh
   ./run_tests.sh
   ```

### For Windows (PowerShell/CMD)

**Option 1: Use Git Bash (Recommended)**
1. Install Git for Windows (includes Git Bash)
2. Open Git Bash
3. Navigate to project directory
4. Run: `./run_all.sh`

**Option 2: Use WSL (Windows Subsystem for Linux)**
1. Install WSL
2. Open WSL terminal
3. Navigate to project directory
4. Run: `./run_all.sh`

**Option 3: Manual Setup**
```powershell
# Project A
cd Project_A_BaselineImagePanel
npm install
npx playwright install chromium
npm run dev  # In separate terminal

# Project B (in new terminal)
cd Project_B_ImprovedImageEnhancementPanel
npm install
npx playwright install chromium
npm run dev  # In separate terminal
```

## Prerequisites

- **Node.js 18+**: Download from [nodejs.org](https://nodejs.org/)
- **npm**: Comes with Node.js
- **Git Bash** (Windows): For running shell scripts
- **curl**: Usually pre-installed on Linux/macOS

## Verification

After setup, verify installation:

```bash
node --version  # Should be 18.x or higher
npm --version   # Should be 9.x or higher
```

## Troubleshooting

### Port Already in Use
If port 3000 or 3001 is already in use:
- **Project A**: Change port in `package.json` script: `"dev": "next dev -p 3002"`
- **Project B**: Change port in `package.json` script: `"dev": "next dev -p 3003"`
- Update `playwright.config.ts` baseURL accordingly

### Permission Denied (Linux/macOS)
```bash
chmod +x setup.sh
chmod +x run_tests.sh
chmod +x run_all.sh
```

### Playwright Browsers Not Installing
```bash
npx playwright install chromium --force
```

### Tests Failing
1. Check server is running: `curl http://localhost:3000` (Project A) or `curl http://localhost:3001` (Project B)
2. Check logs in `logs/` directory
3. Verify test data exists in `test-data/` directory

## Project Structure

```
chatWorkspace/
├── Project_A_BaselineImagePanel/      # Baseline project
├── Project_B_ImprovedImageEnhancementPanel/  # Improved project
├── test_scenarios.json                # Test scenarios
├── run_all.sh                         # Run all tests (Linux/macOS/Git Bash)
├── run_all.bat                        # Run all tests (Windows - basic)
└── README.md                          # Main documentation
```

## Next Steps

1. Run `./run_all.sh` to execute all tests
2. Review `compare_report.md` for comparison results
3. Check `results/` directory for detailed test outputs
4. Check `logs/` directory for execution logs

## Development

To run projects in development mode:

**Project A:**
```bash
cd Project_A_BaselineImagePanel
npm run dev
# Visit http://localhost:3000
```

**Project B:**
```bash
cd Project_B_ImprovedImageEnhancementPanel
npm run dev
# Visit http://localhost:3001
```

## Testing

Run Playwright tests directly:

```bash
# Project A
cd Project_A_BaselineImagePanel
npx playwright test

# Project B
cd Project_B_ImprovedImageEnhancementPanel
npx playwright test
```

## Support

For issues:
1. Check `logs/` directory for error messages
2. Verify Node.js version: `node --version`
3. Verify ports are available: `netstat -an | grep 3000` (Linux) or `netstat -an | findstr 3000` (Windows)
4. Review project-specific README files

