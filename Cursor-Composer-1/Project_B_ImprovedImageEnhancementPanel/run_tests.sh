#!/bin/bash

set -e

echo "=========================================="
echo "Running tests for Project B - Improved"
echo "=========================================="

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi

# Install Playwright browsers if needed
if [ ! -d "node_modules/.cache/playwright" ]; then
    echo "Installing Playwright browsers..."
    npx playwright install chromium
fi

# Create directories for results
mkdir -p results
mkdir -p logs

# Start the server in the background
echo "Starting development server..."
npm run dev > logs/server.log 2>&1 &
SERVER_PID=$!

# Wait for server to be ready
echo "Waiting for server to start..."
MAX_WAIT=30
WAITED=0
while ! curl -s http://localhost:3001 > /dev/null; do
    sleep 1
    WAITED=$((WAITED + 1))
    if [ $WAITED -ge $MAX_WAIT ]; then
        echo "Error: Server did not start within $MAX_WAIT seconds"
        kill $SERVER_PID 2>/dev/null || true
        exit 1
    fi
done

echo "Server is ready!"

# Verify HTTP 200
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3001)
if [ "$HTTP_CODE" != "200" ]; then
    echo "Error: Server returned HTTP $HTTP_CODE instead of 200"
    kill $SERVER_PID 2>/dev/null || true
    exit 1
fi

echo "HTTP 200 verified!"

# Run tests
echo "Running Playwright tests..."
npx playwright test --reporter=json --output-dir=results/playwright-results > logs/test.log 2>&1 || true

# Generate results JSON
cat > results/results_post.json << EOF
{
  "project": "Project_B_ImprovedImageEnhancementPanel",
  "timestamp": "$(date -u +"%Y-%m-%dT%H:%M:%SZ")",
  "serverStatus": "running",
  "httpStatus": $HTTP_CODE,
  "testsRun": true,
  "resultsPath": "results/playwright-results"
}
EOF

# Copy test log
cp logs/test.log logs/log_post.txt 2>/dev/null || echo "Test log not available" > logs/log_post.txt

# Stop the server
echo "Stopping server..."
kill $SERVER_PID 2>/dev/null || true
wait $SERVER_PID 2>/dev/null || true

echo ""
echo "=========================================="
echo "Tests completed!"
echo "Results saved to: results/results_post.json"
echo "Logs saved to: logs/log_post.txt"
echo "=========================================="

