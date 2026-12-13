# Set C, held-out part: the course's figures

Balance: 140 posts: 92 should publish at least one sitting; 48 should publish none (23 not events, 6 of them programmes for those chosen; 25 events with no sitting that may be published: online, no Place, or a day alone).

## Repeated runs (a post is right when all it may publish is published right and nothing wrong)

| Variant | Posts | k | p | pass@k measured (from p) | pass^k measured [95% CI] (from p) |
| --- | --- | --- | --- | --- | --- |
| A (e9c9256a9637) | 140 | 3 | 0.757 | 0.757 (0.986) | 0.757 [0.68, 0.82] (0.434) |
| merged (240535135647) | 140 | 3 | 0.750 | 0.757 (0.984) | 0.743 [0.66, 0.81] (0.422) |

## Each run against the thresholds (thresholds-c.yaml, ruled on 2026-12-04)

| Run | ③ Found | ③ Published right | Thresholds |
| --- | --- | --- | --- |
| held-out-A-k1 | 85/136 = 0.625 [0.54, 0.70] | 85/114 = 0.746 [0.66, 0.82] | c.published-right.floor FAIL (0.746 vs 0.95); c.published-right.target FAIL (0.746 vs 0.98); c.found.floor FAIL (0.625 vs 0.7); c.found.target FAIL (0.625 vs 0.85); c.events-recall.target pass (0.949 vs 0.6); c.events-precision.floor FAIL (0.949 vs 0.95) |
| held-out-A-k2 | 86/136 = 0.632 [0.55, 0.71] | 86/115 = 0.748 [0.66, 0.82] | c.published-right.floor FAIL (0.748 vs 0.95); c.published-right.target FAIL (0.748 vs 0.98); c.found.floor FAIL (0.632 vs 0.7); c.found.target FAIL (0.632 vs 0.85); c.events-recall.target pass (0.966 vs 0.6); c.events-precision.floor FAIL (0.950 vs 0.95) |
| held-out-A-k3 | 85/136 = 0.625 [0.54, 0.70] | 85/114 = 0.746 [0.66, 0.82] | c.published-right.floor FAIL (0.746 vs 0.95); c.published-right.target FAIL (0.746 vs 0.98); c.found.floor FAIL (0.625 vs 0.7); c.found.target FAIL (0.625 vs 0.85); c.events-recall.target pass (0.957 vs 0.6); c.events-precision.floor FAIL (0.933 vs 0.95) |
| held-out-merged-k1 | 84/136 = 0.618 [0.53, 0.70] | 84/118 = 0.712 [0.62, 0.79] | c.published-right.floor FAIL (0.712 vs 0.95); c.published-right.target FAIL (0.712 vs 0.98); c.found.floor FAIL (0.618 vs 0.7); c.found.target FAIL (0.618 vs 0.85); c.events-recall.target pass (0.966 vs 0.6); c.events-precision.floor FAIL (0.934 vs 0.95) |
| held-out-merged-k2 | 84/136 = 0.618 [0.53, 0.70] | 84/118 = 0.712 [0.62, 0.79] | c.published-right.floor FAIL (0.712 vs 0.95); c.published-right.target FAIL (0.712 vs 0.98); c.found.floor FAIL (0.618 vs 0.7); c.found.target FAIL (0.618 vs 0.85); c.events-recall.target pass (0.966 vs 0.6); c.events-precision.floor FAIL (0.934 vs 0.95) |
| held-out-merged-k3 | 85/136 = 0.625 [0.54, 0.70] | 85/114 = 0.746 [0.66, 0.82] | c.published-right.floor FAIL (0.746 vs 0.95); c.published-right.target FAIL (0.746 vs 0.98); c.found.floor FAIL (0.625 vs 0.7); c.found.target FAIL (0.625 vs 0.85); c.events-recall.target pass (0.966 vs 0.6); c.events-precision.floor FAIL (0.934 vs 0.95) |

## Each Source (diagnostic, not judged)

| Run | Source | ③ Found | ③ Published right | ① Events recall | ① Events precision |
| --- | --- | --- | --- | --- | --- |
| held-out-A-k1 | SNU Now | 45/65 = 0.692 [0.57, 0.79] | 45/48 = 0.938 [0.83, 0.98] | 64/65 = 0.985 [0.92, 1.00] | 64/65 = 0.985 [0.92, 1.00] |
| held-out-A-k1 | extra.snu | 40/71 = 0.563 [0.45, 0.67] | 40/66 = 0.606 [0.49, 0.71] | 47/52 = 0.904 [0.79, 0.96] | 47/52 = 0.904 [0.79, 0.96] |
| held-out-A-k2 | SNU Now | 46/65 = 0.708 [0.59, 0.80] | 46/49 = 0.939 [0.83, 0.98] | 65/65 = 1.000 [0.94, 1.00] | 65/66 = 0.985 [0.92, 1.00] |
| held-out-A-k2 | extra.snu | 40/71 = 0.563 [0.45, 0.67] | 40/66 = 0.606 [0.49, 0.71] | 48/52 = 0.923 [0.82, 0.97] | 48/53 = 0.906 [0.80, 0.96] |
| held-out-A-k3 | SNU Now | 45/65 = 0.692 [0.57, 0.79] | 45/48 = 0.938 [0.83, 0.98] | 65/65 = 1.000 [0.94, 1.00] | 65/67 = 0.970 [0.90, 0.99] |
| held-out-A-k3 | extra.snu | 40/71 = 0.563 [0.45, 0.67] | 40/66 = 0.606 [0.49, 0.71] | 47/52 = 0.904 [0.79, 0.96] | 47/53 = 0.887 [0.77, 0.95] |
| held-out-merged-k1 | SNU Now | 45/65 = 0.692 [0.57, 0.79] | 45/53 = 0.849 [0.73, 0.92] | 65/65 = 1.000 [0.94, 1.00] | 65/67 = 0.970 [0.90, 0.99] |
| held-out-merged-k1 | extra.snu | 39/71 = 0.549 [0.43, 0.66] | 39/65 = 0.600 [0.48, 0.71] | 48/52 = 0.923 [0.82, 0.97] | 48/54 = 0.889 [0.78, 0.95] |
| held-out-merged-k2 | SNU Now | 45/65 = 0.692 [0.57, 0.79] | 45/53 = 0.849 [0.73, 0.92] | 65/65 = 1.000 [0.94, 1.00] | 65/67 = 0.970 [0.90, 0.99] |
| held-out-merged-k2 | extra.snu | 39/71 = 0.549 [0.43, 0.66] | 39/65 = 0.600 [0.48, 0.71] | 48/52 = 0.923 [0.82, 0.97] | 48/54 = 0.889 [0.78, 0.95] |
| held-out-merged-k3 | SNU Now | 45/65 = 0.692 [0.57, 0.79] | 45/48 = 0.938 [0.83, 0.98] | 65/65 = 1.000 [0.94, 1.00] | 65/66 = 0.985 [0.92, 1.00] |
| held-out-merged-k3 | extra.snu | 40/71 = 0.563 [0.45, 0.67] | 40/66 = 0.606 [0.49, 0.71] | 48/52 = 0.923 [0.82, 0.97] | 48/55 = 0.873 [0.76, 0.94] |

## Efficiency per call (calls of the Judgement: the 89 posts the rules do not fully read, per run)

| Variant | Calls | API calls | Input tokens (mean) | Output tokens (mean) | Latency p50 [95% CI] | p95 [95% CI] | Cost | Prompt hash |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A (e9c9256a9637) | 267 | 267 | 2851 | 903 | 4.1 s [3.7, 4.4] | 11.7 s [9.2, 13.1] | $0.197 | e9c9256a9637 |
| merged (240535135647) | 267 | 267 | 2881 | 923 | 4.2 s [3.7, 4.5] | 11.3 s [9.0, 14.2] | $0.200 | 240535135647 |
