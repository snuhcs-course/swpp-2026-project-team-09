# Set C, held-out-3 part: the course's figures

Balance: 70 posts: 41 should publish at least one sitting; 29 should publish none (13 not events, 4 of them programmes for those chosen; 16 events with no sitting that may be published: online, no Place, or a day alone).

## Repeated runs (a post is right when all it may publish is published right and nothing wrong)

| Variant | Posts | k | p | pass@k measured (from p) | pass^k measured [95% CI] (from p) |
| --- | --- | --- | --- | --- | --- |
| fixed | 70 | 3 | 0.848 | 0.857 (0.996) | 0.829 [0.72, 0.90] (0.609) |

## Each run against the thresholds (thresholds-c.yaml, ruled on 2026-12-04)

| Run | ③ Found | ③ Published right | Thresholds |
| --- | --- | --- | --- |
| held-out-3-k1 | 40/53 = 0.755 [0.62, 0.85] | 40/48 = 0.833 [0.70, 0.91] | c.published-right.floor FAIL (0.833 vs 0.95); c.published-right.target FAIL (0.833 vs 0.98); c.found.floor pass (0.755 vs 0.7); c.found.target FAIL (0.755 vs 0.85); c.events-recall.target pass (0.965 vs 0.6); c.events-precision.floor FAIL (0.932 vs 0.95) |
| held-out-3-k2 | 36/53 = 0.679 [0.55, 0.79] | 36/43 = 0.837 [0.70, 0.92] | c.published-right.floor FAIL (0.837 vs 0.95); c.published-right.target FAIL (0.837 vs 0.98); c.found.floor FAIL (0.679 vs 0.7); c.found.target FAIL (0.679 vs 0.85); c.events-recall.target pass (0.965 vs 0.6); c.events-precision.floor FAIL (0.948 vs 0.95) |
| held-out-3-k3 | 41/53 = 0.774 [0.64, 0.87] | 41/65 = 0.631 [0.51, 0.74] | c.published-right.floor FAIL (0.631 vs 0.95); c.published-right.target FAIL (0.631 vs 0.98); c.found.floor pass (0.774 vs 0.7); c.found.target FAIL (0.774 vs 0.85); c.events-recall.target pass (0.947 vs 0.6); c.events-precision.floor FAIL (0.915 vs 0.95) |

## Each Source (diagnostic, not judged)

| Run | Source | ③ Found | ③ Published right | ① Events recall | ① Events precision |
| --- | --- | --- | --- | --- | --- |
| held-out-3-k1 | SNU Now | 31/34 = 0.912 [0.77, 0.97] | 31/32 = 0.969 [0.84, 0.99] | 34/34 = 1.000 [0.90, 1.00] | 34/34 = 1.000 [0.90, 1.00] |
| held-out-3-k1 | extra.snu | 9/19 = 0.474 [0.27, 0.68] | 9/16 = 0.563 [0.33, 0.77] | 21/23 = 0.913 [0.73, 0.98] | 21/25 = 0.840 [0.65, 0.94] |
| held-out-3-k2 | SNU Now | 27/34 = 0.794 [0.63, 0.90] | 27/27 = 1.000 [0.88, 1.00] | 34/34 = 1.000 [0.90, 1.00] | 34/34 = 1.000 [0.90, 1.00] |
| held-out-3-k2 | extra.snu | 9/19 = 0.474 [0.27, 0.68] | 9/16 = 0.563 [0.33, 0.77] | 21/23 = 0.913 [0.73, 0.98] | 21/24 = 0.875 [0.69, 0.96] |
| held-out-3-k3 | SNU Now | 32/34 = 0.941 [0.81, 0.98] | 32/33 = 0.970 [0.85, 0.99] | 34/34 = 1.000 [0.90, 1.00] | 34/34 = 1.000 [0.90, 1.00] |
| held-out-3-k3 | extra.snu | 9/19 = 0.474 [0.27, 0.68] | 9/32 = 0.281 [0.16, 0.45] | 20/23 = 0.870 [0.68, 0.95] | 20/25 = 0.800 [0.61, 0.91] |

## Efficiency per call (calls of the Judgement: the 49 posts the rules do not fully read, per run)

| Variant | Calls | API calls | Input tokens (mean) | Output tokens (mean) | Latency p50 [95% CI] | p95 [95% CI] | Cost | Prompt hash |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| fixed | 147 | 147 | 3333 | 918 | 4.2 s [3.4, 4.8] | 10.2 s [8.8, 13.2] | $0.116 | 00a1ec921f6f |
