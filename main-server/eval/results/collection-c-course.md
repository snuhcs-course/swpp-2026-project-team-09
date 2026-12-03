# Set C, development part: the course's figures

Balance: 60 posts: 34 should publish at least one sitting; 26 should publish none (13 not events, 2 of them programmes for those chosen; 13 events with no sitting that may be published: online, no Place, or a day alone).

## Repeated runs (a post is right when all it may publish is published right and nothing wrong)

| Variant | Posts | k | p | pass@k measured (from p) | pass^k measured [95% CI] (from p) |
| --- | --- | --- | --- | --- | --- |
| A | 60 | 3 | 0.839 | 0.850 (0.996) | 0.833 [0.72, 0.91] (0.590) |
| B1 | 60 | 3 | 0.867 | 0.867 (0.998) | 0.867 [0.76, 0.93] (0.651) |

## Each run against the thresholds (thresholds-c.yaml, ruled on 2026-12-04)

| Run | ③ Found | ③ Published right | Thresholds |
| --- | --- | --- | --- |
| A-k1 | 37/50 = 0.740 [0.60, 0.84] | 37/51 = 0.725 [0.59, 0.83] | c.published-right.floor FAIL (0.73 vs 0.95); c.published-right.target FAIL (0.73 vs 0.98); c.found.floor pass (0.74 vs 0.7); c.found.target FAIL (0.74 vs 0.85); c.events-recall.target pass (0.98 vs 0.6); c.events-precision.floor FAIL (0.94 vs 0.95) |
| A-k2 | 37/50 = 0.740 [0.60, 0.84] | 37/51 = 0.725 [0.59, 0.83] | c.published-right.floor FAIL (0.73 vs 0.95); c.published-right.target FAIL (0.73 vs 0.98); c.found.floor pass (0.74 vs 0.7); c.found.target FAIL (0.74 vs 0.85); c.events-recall.target pass (1.00 vs 0.6); c.events-precision.floor FAIL (0.94 vs 0.95) |
| A-k3 | 40/50 = 0.800 [0.67, 0.89] | 40/54 = 0.741 [0.61, 0.84] | c.published-right.floor FAIL (0.74 vs 0.95); c.published-right.target FAIL (0.74 vs 0.98); c.found.floor pass (0.80 vs 0.7); c.found.target FAIL (0.80 vs 0.85); c.events-recall.target pass (0.98 vs 0.6); c.events-precision.floor FAIL (0.94 vs 0.95) |
| B1-k1 | 40/50 = 0.800 [0.67, 0.89] | 40/52 = 0.769 [0.64, 0.86] | c.published-right.floor FAIL (0.77 vs 0.95); c.published-right.target FAIL (0.77 vs 0.98); c.found.floor pass (0.80 vs 0.7); c.found.target FAIL (0.80 vs 0.85); c.events-recall.target pass (0.96 vs 0.6); c.events-precision.floor pass (0.96 vs 0.95) |
| B1-k2 | 40/50 = 0.800 [0.67, 0.89] | 40/52 = 0.769 [0.64, 0.86] | c.published-right.floor FAIL (0.77 vs 0.95); c.published-right.target FAIL (0.77 vs 0.98); c.found.floor pass (0.80 vs 0.7); c.found.target FAIL (0.80 vs 0.85); c.events-recall.target pass (0.96 vs 0.6); c.events-precision.floor pass (0.96 vs 0.95) |
| B1-k3 | 40/50 = 0.800 [0.67, 0.89] | 40/52 = 0.769 [0.64, 0.86] | c.published-right.floor FAIL (0.77 vs 0.95); c.published-right.target FAIL (0.77 vs 0.98); c.found.floor pass (0.80 vs 0.7); c.found.target FAIL (0.80 vs 0.85); c.events-recall.target pass (0.98 vs 0.6); c.events-precision.floor pass (0.96 vs 0.95) |

## Each Source (diagnostic, not judged)

| Run | Source | ③ Found | ③ Published right | ① Events recall | ① Events precision |
| --- | --- | --- | --- | --- | --- |
| A-k1 | SNU Now | 21/27 = 0.778 [0.59, 0.89] | 21/21 = 1.000 [0.85, 1.00] | 28/29 = 0.966 [0.83, 0.99] | 28/28 = 1.000 [0.88, 1.00] |
| A-k1 | extra.snu | 16/23 = 0.696 [0.49, 0.84] | 16/30 = 0.533 [0.36, 0.70] | 18/18 = 1.000 [0.82, 1.00] | 18/21 = 0.857 [0.65, 0.95] |
| A-k2 | SNU Now | 21/27 = 0.778 [0.59, 0.89] | 21/21 = 1.000 [0.85, 1.00] | 29/29 = 1.000 [0.88, 1.00] | 29/29 = 1.000 [0.88, 1.00] |
| A-k2 | extra.snu | 16/23 = 0.696 [0.49, 0.84] | 16/30 = 0.533 [0.36, 0.70] | 18/18 = 1.000 [0.82, 1.00] | 18/21 = 0.857 [0.65, 0.95] |
| A-k3 | SNU Now | 24/27 = 0.889 [0.72, 0.96] | 24/24 = 1.000 [0.86, 1.00] | 28/29 = 0.966 [0.83, 0.99] | 28/28 = 1.000 [0.88, 1.00] |
| A-k3 | extra.snu | 16/23 = 0.696 [0.49, 0.84] | 16/30 = 0.533 [0.36, 0.70] | 18/18 = 1.000 [0.82, 1.00] | 18/21 = 0.857 [0.65, 0.95] |
| B1-k1 | SNU Now | 24/27 = 0.889 [0.72, 0.96] | 24/24 = 1.000 [0.86, 1.00] | 28/29 = 0.966 [0.83, 0.99] | 28/28 = 1.000 [0.88, 1.00] |
| B1-k1 | extra.snu | 16/23 = 0.696 [0.49, 0.84] | 16/28 = 0.571 [0.39, 0.73] | 17/18 = 0.944 [0.74, 0.99] | 17/19 = 0.895 [0.69, 0.97] |
| B1-k2 | SNU Now | 24/27 = 0.889 [0.72, 0.96] | 24/24 = 1.000 [0.86, 1.00] | 28/29 = 0.966 [0.83, 0.99] | 28/28 = 1.000 [0.88, 1.00] |
| B1-k2 | extra.snu | 16/23 = 0.696 [0.49, 0.84] | 16/28 = 0.571 [0.39, 0.73] | 17/18 = 0.944 [0.74, 0.99] | 17/19 = 0.895 [0.69, 0.97] |
| B1-k3 | SNU Now | 24/27 = 0.889 [0.72, 0.96] | 24/24 = 1.000 [0.86, 1.00] | 28/29 = 0.966 [0.83, 0.99] | 28/28 = 1.000 [0.88, 1.00] |
| B1-k3 | extra.snu | 16/23 = 0.696 [0.49, 0.84] | 16/28 = 0.571 [0.39, 0.73] | 18/18 = 1.000 [0.82, 1.00] | 18/20 = 0.900 [0.70, 0.97] |

## Efficiency per call (calls of the Judgement: the 43 posts the rules do not fully read, per run)

| Variant | Calls | API calls | Input tokens (mean) | Output tokens (mean) | Latency p50 [95% CI] | p95 [95% CI] | Cost | Prompt hash |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A | 129 | 129 | 2716 | 880 | 4.4 s [3.9, 5.1] | 12.5 s [10.5, 14.0] | $0.092 | e9c9256a9637 |
| B1 | 129 | 129 | 3149 | 843 | 3.8 s [3.4, 4.1] | 11.9 s [8.6, 13.7] | $0.095 | 951e38d915e6 |
