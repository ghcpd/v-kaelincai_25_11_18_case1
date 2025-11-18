# Compare Report

This document summarizes how Project A (baseline) and Project B (enhanced) behave when the shared `run_all.sh` orchestration is executed.

- **Correctness**: Project A only confirms raw upload rendering, while Project B verifies the enhancement pipeline plus the A/B/A|B views.
- **Enhancement quality**: Project B adds brightness/sharpen processing and status/ retry messaging; Project A does not modify pixels.
- **Difference in UX**: Project B exposes dedicated control and result panels, view toggles, and a slider for split comparisons.
- **Error-handling & responsiveness**: Project B handles weak-network retries, accessible labels, and a responsive single-column layout on narrow screens.
- **Aggregate output**: After running `./run_all.sh`, the script copies each project's `results_post.json` into `/results` and rewrites this report with actual pass/fail metrics.
