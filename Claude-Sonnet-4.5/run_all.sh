#!/bin/bash

# Master Test Runner
# Runs tests for both Project A and Project B, then generates comparison report

set -e  # Exit on error

WORKSPACE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_A_DIR="$WORKSPACE_DIR/Project_A_BaselineImagePanel"
PROJECT_B_DIR="$WORKSPACE_DIR/Project_B_ImprovedImageEnhancementPanel"
RESULTS_DIR="$WORKSPACE_DIR/results"

echo "========================================="
echo "Image Enhancement UI/UX Evaluation"
echo "========================================="
echo ""

# Create results directory
mkdir -p "$RESULTS_DIR"

# Run Project A tests
echo "Running Project A (Baseline) tests..."
cd "$PROJECT_A_DIR"
bash run_tests.sh || PROJECT_A_EXIT=$?
echo ""

# Run Project B tests
echo "Running Project B (Enhanced) tests..."
cd "$PROJECT_B_DIR"
bash run_tests.sh || PROJECT_B_EXIT=$?
echo ""

# Aggregate results
echo "Aggregating results..."
cd "$WORKSPACE_DIR"

# Copy results to central location
if [ -f "$PROJECT_A_DIR/results/results_pre.json" ]; then
  cp "$PROJECT_A_DIR/results/results_pre.json" "$RESULTS_DIR/"
fi

if [ -f "$PROJECT_A_DIR/logs/log_pre.txt" ]; then
  cp "$PROJECT_A_DIR/logs/log_pre.txt" "$RESULTS_DIR/"
fi

if [ -f "$PROJECT_B_DIR/results/results_post.json" ]; then
  cp "$PROJECT_B_DIR/results/results_post.json" "$RESULTS_DIR/"
fi

if [ -f "$PROJECT_B_DIR/logs/log_post.txt" ]; then
  cp "$PROJECT_B_DIR/logs/log_post.txt" "$RESULTS_DIR/"
fi

# Generate comparison report
echo "Generating comparison report..."
node generate_report.js

echo ""
echo "========================================="
echo "All Tests Complete"
echo "========================================="
echo "Results saved to: $RESULTS_DIR"
echo "Comparison report: $WORKSPACE_DIR/compare_report.md"
echo ""

# Show summary
if [ -f "$WORKSPACE_DIR/compare_report.md" ]; then
  echo "Report Preview:"
  head -n 30 "$WORKSPACE_DIR/compare_report.md"
fi

exit 0
