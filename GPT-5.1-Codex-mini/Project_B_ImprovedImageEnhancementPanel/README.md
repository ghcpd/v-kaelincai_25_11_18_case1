# Project B: Improved Image Enhancement Panel

This version introduces a structured UI/UX workflow around image enhancement with the following improvements over Project A:

- Distinct upload, control, and result panels with modern spacing
- Status messaging, loading indicators, and retry flows for reliability
- Original display (Image A), enhanced output (Image B), and an interactive A|B split comparison
- View-mode toggles plus a slider to shift the split percentage
- Mock enhancement pipeline (brightness boost + sharpen) executed via canvas
- Weak-network simulation support via `window.__TEST_SIMULATE_WEAK_NETWORK__`
- Responsive breakpoints and accessible semantics (aria labels, keyboard focus)

## Getting started
1. Run `./setup.sh` to install Playwright.
2. Serve the static files via `python -m http.server 3000` and open `http://localhost:3000`.

## Testing
Use `./run_tests.sh` to:

1. Install npm dependencies
2. Launch `python -m http.server 3000` and wait for an HTTP 200
3. Run `tests/test_runner.js` with `PROJECT_KEY=B`
4. Save logs in `logs/log_pre.txt`, `logs/log_post.txt`, `logs/run_tests_shell.log`
5. Save JSON reports in `results/results_pre.json` and `results/results_post.json`

The Playwright helper consumes `test_scenarios.json` to verify:

- Baseline empty state messaging
- Full enhancement flow and A/B/A|B toggles
- Slider-driven split overlay adjustments
- Weak-network failure + retry
- Invalid file handling (type/size)
- Keyboard access to the dropzone and slider labels
- Responsive layout behavior on narrow viewports

## Troubleshooting
- Ensure `python` and `curl` are available for the test script.
- If Playwright prompts for browser downloads, rerun `npm install` inside the project.

## Limitations
- Enhancement mimics brightness/sharpen adjustments through canvas math rather than advanced ML filters.
- Visual validation relies on DOM states and text, not pixel-perfect diffing.
