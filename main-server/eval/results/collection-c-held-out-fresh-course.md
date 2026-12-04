# Set C, held-out-fresh part: the course's figures

Balance: 100 posts: 55 should publish at least one sitting; 45 should publish none (24 not events, 9 of them programmes for those chosen; 21 events with no sitting that may be published: online, no Place, or a day alone).

## Repeated runs (a post is right when all it may publish is published right and nothing wrong)

| Variant | Posts | k | p | pass@k measured (from p) | pass^k measured [95% CI] (from p) |
| --- | --- | --- | --- | --- | --- |
| fixed as read | 100 | 3 | 0.863 | 0.870 (0.997) | 0.850 [0.77, 0.91] (0.643) |
| fixed after review | 100 | 3 | 0.863 | 0.870 (0.997) | 0.850 [0.77, 0.91] (0.643) |
| fixes 4-5 rerun | 100 | 3 | 0.847 | 0.880 (0.996) | 0.810 [0.72, 0.87] (0.607) |

## Each run against the thresholds (thresholds-c.yaml, ruled on 2026-12-04)

| Run | ③ Found | ③ Published right | Thresholds |
| --- | --- | --- | --- |
| held-out-fresh-k1 | 49/66 = 0.742 [0.63, 0.83] | 49/63 = 0.778 [0.66, 0.86] | c.published-right.floor FAIL (0.778 vs 0.95); c.published-right.target FAIL (0.778 vs 0.98); c.found.floor pass (0.742 vs 0.7); c.found.target FAIL (0.742 vs 0.85); c.events-recall.target pass (0.974 vs 0.6); c.events-precision.floor pass (0.974 vs 0.95) |
| held-out-fresh-k2 | 49/66 = 0.742 [0.63, 0.83] | 49/63 = 0.778 [0.66, 0.86] | c.published-right.floor FAIL (0.778 vs 0.95); c.published-right.target FAIL (0.778 vs 0.98); c.found.floor pass (0.742 vs 0.7); c.found.target FAIL (0.742 vs 0.85); c.events-recall.target pass (0.974 vs 0.6); c.events-precision.floor pass (0.974 vs 0.95) |
| held-out-fresh-k3 | 48/66 = 0.727 [0.61, 0.82] | 48/64 = 0.750 [0.63, 0.84] | c.published-right.floor FAIL (0.750 vs 0.95); c.published-right.target FAIL (0.750 vs 0.98); c.found.floor pass (0.727 vs 0.7); c.found.target FAIL (0.727 vs 0.85); c.events-recall.target pass (0.974 vs 0.6); c.events-precision.floor pass (0.974 vs 0.95) |
| held-out-fresh-final-k1 | 49/66 = 0.742 [0.63, 0.83] | 49/62 = 0.790 [0.67, 0.87] | c.published-right.floor FAIL (0.790 vs 0.95); c.published-right.target FAIL (0.790 vs 0.98); c.found.floor pass (0.742 vs 0.7); c.found.target FAIL (0.742 vs 0.85); c.events-recall.target pass (0.974 vs 0.6); c.events-precision.floor pass (0.974 vs 0.95) |
| held-out-fresh-final-k2 | 49/66 = 0.742 [0.63, 0.83] | 49/62 = 0.790 [0.67, 0.87] | c.published-right.floor FAIL (0.790 vs 0.95); c.published-right.target FAIL (0.790 vs 0.98); c.found.floor pass (0.742 vs 0.7); c.found.target FAIL (0.742 vs 0.85); c.events-recall.target pass (0.974 vs 0.6); c.events-precision.floor pass (0.974 vs 0.95) |
| held-out-fresh-final-k3 | 48/66 = 0.727 [0.61, 0.82] | 48/63 = 0.762 [0.64, 0.85] | c.published-right.floor FAIL (0.762 vs 0.95); c.published-right.target FAIL (0.762 vs 0.98); c.found.floor pass (0.727 vs 0.7); c.found.target FAIL (0.727 vs 0.85); c.events-recall.target pass (0.974 vs 0.6); c.events-precision.floor pass (0.974 vs 0.95) |
| held-out-fresh-rerun-k1 | 48/66 = 0.727 [0.61, 0.82] | 48/50 = 0.960 [0.87, 0.99] | c.published-right.floor pass (0.960 vs 0.95); c.published-right.target FAIL (0.960 vs 0.98); c.found.floor pass (0.727 vs 0.7); c.found.target FAIL (0.727 vs 0.85); c.events-recall.target pass (0.961 vs 0.6); c.events-precision.floor pass (0.986 vs 0.95) |
| held-out-fresh-rerun-k2 | 47/66 = 0.712 [0.59, 0.81] | 47/63 = 0.746 [0.63, 0.84] | c.published-right.floor FAIL (0.746 vs 0.95); c.published-right.target FAIL (0.746 vs 0.98); c.found.floor pass (0.712 vs 0.7); c.found.target FAIL (0.712 vs 0.85); c.events-recall.target pass (0.974 vs 0.6); c.events-precision.floor pass (0.974 vs 0.95) |
| held-out-fresh-rerun-k3 | 48/66 = 0.727 [0.61, 0.82] | 48/63 = 0.762 [0.64, 0.85] | c.published-right.floor FAIL (0.762 vs 0.95); c.published-right.target FAIL (0.762 vs 0.98); c.found.floor pass (0.727 vs 0.7); c.found.target FAIL (0.727 vs 0.85); c.events-recall.target pass (0.974 vs 0.6); c.events-precision.floor pass (0.974 vs 0.95) |

## Each Source (diagnostic, not judged)

| Run | Source | ③ Found | ③ Published right | ① Events recall | ① Events precision |
| --- | --- | --- | --- | --- | --- |
| held-out-fresh-k1 | SNU Now | 31/39 = 0.795 [0.64, 0.89] | 31/33 = 0.939 [0.80, 0.98] | 45/46 = 0.978 [0.89, 1.00] | 45/46 = 0.978 [0.89, 1.00] |
| held-out-fresh-k1 | extra.snu | 18/27 = 0.667 [0.48, 0.81] | 18/30 = 0.600 [0.42, 0.75] | 29/30 = 0.967 [0.83, 0.99] | 29/30 = 0.967 [0.83, 0.99] |
| held-out-fresh-k2 | SNU Now | 31/39 = 0.795 [0.64, 0.89] | 31/33 = 0.939 [0.80, 0.98] | 45/46 = 0.978 [0.89, 1.00] | 45/46 = 0.978 [0.89, 1.00] |
| held-out-fresh-k2 | extra.snu | 18/27 = 0.667 [0.48, 0.81] | 18/30 = 0.600 [0.42, 0.75] | 29/30 = 0.967 [0.83, 0.99] | 29/30 = 0.967 [0.83, 0.99] |
| held-out-fresh-k3 | SNU Now | 30/39 = 0.769 [0.62, 0.87] | 30/32 = 0.938 [0.80, 0.98] | 45/46 = 0.978 [0.89, 1.00] | 45/46 = 0.978 [0.89, 1.00] |
| held-out-fresh-k3 | extra.snu | 18/27 = 0.667 [0.48, 0.81] | 18/32 = 0.563 [0.39, 0.72] | 29/30 = 0.967 [0.83, 0.99] | 29/30 = 0.967 [0.83, 0.99] |
| held-out-fresh-final-k1 | SNU Now | 31/39 = 0.795 [0.64, 0.89] | 31/32 = 0.969 [0.84, 0.99] | 45/46 = 0.978 [0.89, 1.00] | 45/46 = 0.978 [0.89, 1.00] |
| held-out-fresh-final-k1 | extra.snu | 18/27 = 0.667 [0.48, 0.81] | 18/30 = 0.600 [0.42, 0.75] | 29/30 = 0.967 [0.83, 0.99] | 29/30 = 0.967 [0.83, 0.99] |
| held-out-fresh-final-k2 | SNU Now | 31/39 = 0.795 [0.64, 0.89] | 31/32 = 0.969 [0.84, 0.99] | 45/46 = 0.978 [0.89, 1.00] | 45/46 = 0.978 [0.89, 1.00] |
| held-out-fresh-final-k2 | extra.snu | 18/27 = 0.667 [0.48, 0.81] | 18/30 = 0.600 [0.42, 0.75] | 29/30 = 0.967 [0.83, 0.99] | 29/30 = 0.967 [0.83, 0.99] |
| held-out-fresh-final-k3 | SNU Now | 30/39 = 0.769 [0.62, 0.87] | 30/31 = 0.968 [0.84, 0.99] | 45/46 = 0.978 [0.89, 1.00] | 45/46 = 0.978 [0.89, 1.00] |
| held-out-fresh-final-k3 | extra.snu | 18/27 = 0.667 [0.48, 0.81] | 18/32 = 0.563 [0.39, 0.72] | 29/30 = 0.967 [0.83, 0.99] | 29/30 = 0.967 [0.83, 0.99] |
| held-out-fresh-rerun-k1 | SNU Now | 30/39 = 0.769 [0.62, 0.87] | 30/31 = 0.968 [0.84, 0.99] | 44/46 = 0.957 [0.85, 0.99] | 44/45 = 0.978 [0.88, 1.00] |
| held-out-fresh-rerun-k1 | extra.snu | 18/27 = 0.667 [0.48, 0.81] | 18/19 = 0.947 [0.75, 0.99] | 29/30 = 0.967 [0.83, 0.99] | 29/29 = 1.000 [0.88, 1.00] |
| held-out-fresh-rerun-k2 | SNU Now | 30/39 = 0.769 [0.62, 0.87] | 30/31 = 0.968 [0.84, 0.99] | 45/46 = 0.978 [0.89, 1.00] | 45/46 = 0.978 [0.89, 1.00] |
| held-out-fresh-rerun-k2 | extra.snu | 17/27 = 0.630 [0.44, 0.78] | 17/32 = 0.531 [0.36, 0.69] | 29/30 = 0.967 [0.83, 0.99] | 29/30 = 0.967 [0.83, 0.99] |
| held-out-fresh-rerun-k3 | SNU Now | 30/39 = 0.769 [0.62, 0.87] | 30/31 = 0.968 [0.84, 0.99] | 45/46 = 0.978 [0.89, 1.00] | 45/46 = 0.978 [0.89, 1.00] |
| held-out-fresh-rerun-k3 | extra.snu | 18/27 = 0.667 [0.48, 0.81] | 18/32 = 0.563 [0.39, 0.72] | 29/30 = 0.967 [0.83, 0.99] | 29/30 = 0.967 [0.83, 0.99] |

## Efficiency per call (calls of the Judgement: the 75 posts the rules do not fully read, per run)

| Variant | Calls | API calls | Input tokens (mean) | Output tokens (mean) | Latency p50 [95% CI] | p95 [95% CI] | Cost | Prompt hash |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| fixed as read | 225 | 222 | 3026 | 766 | 3.7 s [3.5, 4.2] | 12.2 s [9.5, 15.9] | $0.154 | 00a1ec921f6f |
| fixed after review | 225 | 222 | 3026 | 766 | 3.7 s [3.5, 4.2] | 12.2 s [9.5, 15.9] | $0.154 | 00a1ec921f6f |
| fixes 4-5 rerun | 225 | 225 | 3092 | 842 | 3.6 s [3.3, 3.9] | 10.2 s [9.1, 14.3] | $0.164 | 00a1ec921f6f |
