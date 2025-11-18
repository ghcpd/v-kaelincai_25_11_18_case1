#!/bin/bash

# Project A - Baseline Image Panel Test Runner
# This script sets up, runs, and tests the baseline image upload panel

set -e  # Exit on error

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
RESULTS_DIR="$PROJECT_DIR/results"
LOGS_DIR="$PROJECT_DIR/logs"

echo "========================================="
echo "Project A - Baseline Image Panel"
echo "========================================="

# Create directories
mkdir -p "$RESULTS_DIR"
mkdir -p "$LOGS_DIR"

# Install dependencies
echo "Installing dependencies..."
npm install > "$LOGS_DIR/install.log" 2>&1

# Install Playwright browsers if not already installed
echo "Setting up Playwright browsers..."
npx playwright install chromium > "$LOGS_DIR/playwright_install.log" 2>&1

# Start HTTP server in background
echo "Starting HTTP server on port 3000..."
python -m http.server 3000 > "$LOGS_DIR/server.log" 2>&1 &
SERVER_PID=$!

# Wait for server to be ready
echo "Waiting for server to start..."
for i in {1..30}; do
  if curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo "Server is ready!"
    break
  fi
  if [ $i -eq 30 ]; then
    echo "ERROR: Server failed to start within 30 seconds"
    kill $SERVER_PID 2>/dev/null || true
    exit 1
  fi
  sleep 1
done

# Run tests
echo "Running Playwright tests..."
npx playwright test > "$LOGS_DIR/log_pre.txt" 2>&1 || TEST_EXIT_CODE=$?

# Copy results
if [ -f "$RESULTS_DIR/results_pre.json" ]; then
  echo "Test results saved to $RESULTS_DIR/results_pre.json"
else
  echo "WARNING: Test results file not found"
fi

# Shutdown server
echo "Shutting down server..."
kill $SERVER_PID 2>/dev/null || true
wait $SERVER_PID 2>/dev/null || true

echo "========================================="
echo "Project A Tests Complete"
echo "========================================="

# Exit with test exit code if it failed
exit ${TEST_EXIT_CODE:-0}
