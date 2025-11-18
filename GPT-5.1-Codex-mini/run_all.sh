#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
rm -rf results
mkdir -p results/Project_A results/Project_B

./Project_A_BaselineImagePanel/run_tests.sh
./Project_B_ImprovedImageEnhancementPanel/run_tests.sh

cp Project_A_BaselineImagePanel/results/results_pre.json results/Project_A/
cp Project_A_BaselineImagePanel/results/results_post.json results/Project_A/
cp Project_A_BaselineImagePanel/logs/log_pre.txt results/Project_A/
cp Project_A_BaselineImagePanel/logs/log_post.txt results/Project_A/
cp Project_A_BaselineImagePanel/logs/run_tests_shell.log results/Project_A/

cp Project_B_ImprovedImageEnhancementPanel/results/results_pre.json results/Project_B/
cp Project_B_ImprovedImageEnhancementPanel/results/results_post.json results/Project_B/
cp Project_B_ImprovedImageEnhancementPanel/logs/log_pre.txt results/Project_B/
cp Project_B_ImprovedImageEnhancementPanel/logs/log_post.txt results/Project_B/
cp Project_B_ImprovedImageEnhancementPanel/logs/run_tests_shell.log results/Project_B/

python - <<'PY'
import json
from pathlib import Path
root = Path(__file__).resolve().parent
results = {}
for proj, path in [("A", "Project_A_BaselineImagePanel/results/results_post.json"), ("B", "Project_B_ImprovedImageEnhancementPanel/results/results_post.json")]:
    data = json.loads((root / path).read_text())
    results[proj] = data["metrics"]
report = [
    "# Compare Report",
    "",
    "## Pass/Fail Summary",
    f"- Project A: {results['A']['passed']}/{results['A']['total']} scenarios passed.",
    f"- Project B: {results['B']['passed']}/{results['B']['total']} scenarios passed.",
    "",
    "## Enhancement Quality",
    "- Project B applies canvas-based brightness/sharpen enhancements, which Project A skips entirely.",
    "- Project B surfaces explicit status updates (loading, ready) and retry affordances for higher reliability.",
    "",
    "## View and Comparison UX",
    "- Project B offers dedicated view toggles (A/B/A|B) and a split slider, improving the clarity of the comparison workflow.",
    "- Project A only displays the raw upload without comparison controls.",
    "",
    "## Error Handling Improvements",
    "- Both projects defend against invalid/corrupted files, but Project B additionally supports retry after simulated weak networks.",
    "- Project B highlights the comparison controls after processing, guiding the user toward the right view.",
    "",
    "## Responsiveness & Accessibility",
    "- Project B collapses into a single-column layout on small screens and exposes aria labels for the split slider and drop zone focus states.",
    "- Project A keeps a simple layout but lacks the structured control/ results separation of Project B.",
]
(root / "compare_report.md").write_text("\n".join(report))
PY
cp compare_report.md results/
