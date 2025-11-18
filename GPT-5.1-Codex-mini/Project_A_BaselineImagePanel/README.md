# Project A: Baseline Image Panel

A simple static panel that allows users to upload an image and view it without any enhancement. This baseline demonstrates the existing shortfalls—minimal layout structure, no comparison views, and only raw rendering.

## Features
- Responsive two-column layout that stacks on smaller screens
- Accessible drop zone with keyboard focus states and instructions
- File validation for type and size (max 10 MB)
- Status messaging via `aria-live`
- Reset/clear buttons to remove the current preview

## Getting started
1. Run `./setup.sh` to install dependencies (Playwright).
2. Launch the static server manually with `python -m http.server 3000` and open `http://localhost:3000` to explore the UI.

## Testing
- Run `./run_tests.sh` to:
  1. Install dependencies
  2. Start a `python -m http.server` instance on port 3000
  3. Wait for the server to respond (HTTP 200)
  4. Execute the Playwright-based `tests/test_runner.js` script
  5. Save the textual logs at `logs/log_pre.txt` and `logs/log_post.txt`
  6. Write JSON reports at `results/results_pre.json` and `results/results_post.json`

The Playwright runner reads the shared `test_scenarios.json` at the workspace root to cover:
- Empty state behavior
- Standard upload flow
- Invalid file rejection
- Oversized file handling
- Accessibility focus/alt text checks

## Troubleshooting
- The `run_tests.sh` script relies on `python` and `curl` being available in your PATH.
- If Playwright fails to download browsers, rerun `npm install`.
- Results/log files are created inside `results/` and `logs/` so they can be reused as artifacts.

## Limitations
- Image handling is limited to previewing the raw upload without any enhancement pipeline.
- Visual verification relies on DOM assertions rather than pixel-perfect image comparisons.
- There is no mock network delay or retry logic in this version.
