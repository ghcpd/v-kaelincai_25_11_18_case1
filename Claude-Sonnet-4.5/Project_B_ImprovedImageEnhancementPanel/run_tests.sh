#!/bin/bash

# Project B - Enhanced Image Panel Test Runner
# This script sets up, runs, and tests the enhanced image panel with Next.js

set -e  # Exit on error

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
RESULTS_DIR="$PROJECT_DIR/results"
LOGS_DIR="$PROJECT_DIR/logs"

echo "========================================="
echo "Project B - Enhanced Image Panel"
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

# Build Next.js app
echo "Building Next.js application..."
npm run build > "$LOGS_DIR/build.log" 2>&1

# Start Next.js server in background
echo "Starting Next.js dev server on port 3000..."
npm run dev > "$LOGS_DIR/server.log" 2>&1 &
SERVER_PID=$!

# Wait for server to be ready
echo "Waiting for Next.js server to start..."
for i in {1..60}; do
  if curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo "Server is ready!"
    break
  fi
  if [ $i -eq 60 ]; then
    echo "ERROR: Server failed to start within 60 seconds"
    kill $SERVER_PID 2>/dev/null || true
    exit 1
  fi
  sleep 1
done

# Additional wait for Next.js to fully initialize
sleep 3

# Run tests
echo "Running Playwright tests..."
npx playwright test > "$LOGS_DIR/log_post.txt" 2>&1 || TEST_EXIT_CODE=$?

# Copy results
if [ -f "$RESULTS_DIR/results_post.json" ]; then
  echo "Test results saved to $RESULTS_DIR/results_post.json"
else
  echo "WARNING: Test results file not found"
fi

# Shutdown server
echo "Shutting down server..."
kill $SERVER_PID 2>/dev/null || true

# Kill any remaining Node processes on port 3000
lsof -ti:3000 | xargs kill -9 2>/dev/null || true

echo "========================================="
echo "Project B Tests Complete"
echo "========================================="

# Exit with test exit code if it failed
exit ${TEST_EXIT_CODE:-0}
