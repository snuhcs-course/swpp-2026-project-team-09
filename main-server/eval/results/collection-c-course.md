# Set C, development part: the course's figures

Balance: 90 posts: 41 should publish at least one sitting; 49 should publish none (27 not events, 4 of them programmes for those chosen; 22 events with no sitting that may be published: online, no Place, or a day alone).

## Repeated runs (a post is right when all it may publish is published right and nothing wrong)

| Variant | Posts | k | p | pass@k measured (from p) | pass^k measured [95% CI] (from p) |
| --- | --- | --- | --- | --- | --- |
| before | 90 | 3 | 0.863 | 0.889 (0.997) | 0.833 [0.74, 0.90] (0.643) |
| fixed | 90 | 3 | 0.937 | 0.956 (1.000) | 0.922 [0.85, 0.96] (0.823) |
| after review | 90 | 3 | 0.937 | 0.956 (1.000) | 0.922 [0.85, 0.96] (0.823) |
| fixes 4-5 | 90 | 3 | 0.919 | 0.933 (0.999) | 0.900 [0.82, 0.95] (0.775) |

## Each run against the thresholds (thresholds-c.yaml, ruled on 2026-12-04)

| Run | ③ Found | ③ Published right | Thresholds |
| --- | --- | --- | --- |
| before-k1 | 50/62 = 0.806 [0.69, 0.89] | 50/83 = 0.602 [0.49, 0.70] | c.published-right.floor FAIL (0.602 vs 0.95); c.published-right.target FAIL (0.602 vs 0.98); c.found.floor pass (0.806 vs 0.7); c.found.target FAIL (0.806 vs 0.85); c.events-recall.target pass (0.984 vs 0.6); c.events-precision.floor FAIL (0.873 vs 0.95) |
| before-k2 | 51/62 = 0.823 [0.71, 0.90] | 51/75 = 0.680 [0.57, 0.77] | c.published-right.floor FAIL (0.680 vs 0.95); c.published-right.target FAIL (0.680 vs 0.98); c.found.floor pass (0.823 vs 0.7); c.found.target FAIL (0.823 vs 0.85); c.events-recall.target pass (1.000 vs 0.6); c.events-precision.floor FAIL (0.887 vs 0.95) |
| before-k3 | 52/62 = 0.839 [0.73, 0.91] | 52/83 = 0.627 [0.52, 0.72] | c.published-right.floor FAIL (0.627 vs 0.95); c.published-right.target FAIL (0.627 vs 0.98); c.found.floor pass (0.839 vs 0.7); c.found.target FAIL (0.839 vs 0.85); c.events-recall.target pass (0.984 vs 0.6); c.events-precision.floor FAIL (0.886 vs 0.95) |
| after3-k1 | 53/62 = 0.855 [0.75, 0.92] | 53/58 = 0.914 [0.81, 0.96] | c.published-right.floor FAIL (0.914 vs 0.95); c.published-right.target FAIL (0.914 vs 0.98); c.found.floor pass (0.855 vs 0.7); c.found.target pass (0.855 vs 0.85); c.events-recall.target pass (0.984 vs 0.6); c.events-precision.floor pass (0.969 vs 0.95) |
| after3-k2 | 53/62 = 0.855 [0.75, 0.92] | 53/53 = 1.000 [0.93, 1.00] | c.published-right.floor pass (1.000 vs 0.95); c.published-right.target pass (1.000 vs 0.98); c.found.floor pass (0.855 vs 0.7); c.found.target pass (0.855 vs 0.85); c.events-recall.target pass (0.968 vs 0.6); c.events-precision.floor pass (0.984 vs 0.95) |
| after3-k3 | 57/62 = 0.919 [0.82, 0.97] | 57/62 = 0.919 [0.82, 0.97] | c.published-right.floor FAIL (0.919 vs 0.95); c.published-right.target FAIL (0.919 vs 0.98); c.found.floor pass (0.919 vs 0.7); c.found.target pass (0.919 vs 0.85); c.events-recall.target pass (0.984 vs 0.6); c.events-precision.floor pass (0.984 vs 0.95) |
| final-k1 | 53/62 = 0.855 [0.75, 0.92] | 53/58 = 0.914 [0.81, 0.96] | c.published-right.floor FAIL (0.914 vs 0.95); c.published-right.target FAIL (0.914 vs 0.98); c.found.floor pass (0.855 vs 0.7); c.found.target pass (0.855 vs 0.85); c.events-recall.target pass (0.984 vs 0.6); c.events-precision.floor pass (0.969 vs 0.95) |
| final-k2 | 53/62 = 0.855 [0.75, 0.92] | 53/53 = 1.000 [0.93, 1.00] | c.published-right.floor pass (1.000 vs 0.95); c.published-right.target pass (1.000 vs 0.98); c.found.floor pass (0.855 vs 0.7); c.found.target pass (0.855 vs 0.85); c.events-recall.target pass (0.968 vs 0.6); c.events-precision.floor pass (0.984 vs 0.95) |
| final-k3 | 57/62 = 0.919 [0.82, 0.97] | 57/62 = 0.919 [0.82, 0.97] | c.published-right.floor FAIL (0.919 vs 0.95); c.published-right.target FAIL (0.919 vs 0.98); c.found.floor pass (0.919 vs 0.7); c.found.target pass (0.919 vs 0.85); c.events-recall.target pass (0.984 vs 0.6); c.events-precision.floor pass (0.984 vs 0.95) |
| fix45-k1 | 52/62 = 0.839 [0.73, 0.91] | 52/56 = 0.929 [0.83, 0.97] | c.published-right.floor FAIL (0.929 vs 0.95); c.published-right.target FAIL (0.929 vs 0.98); c.found.floor pass (0.839 vs 0.7); c.found.target FAIL (0.839 vs 0.85); c.events-recall.target pass (0.984 vs 0.6); c.events-precision.floor pass (0.984 vs 0.95) |
| fix45-k2 | 51/62 = 0.823 [0.71, 0.90] | 51/56 = 0.911 [0.81, 0.96] | c.published-right.floor FAIL (0.911 vs 0.95); c.published-right.target FAIL (0.911 vs 0.98); c.found.floor pass (0.823 vs 0.7); c.found.target FAIL (0.823 vs 0.85); c.events-recall.target pass (0.984 vs 0.6); c.events-precision.floor pass (0.969 vs 0.95) |
| fix45-k3 | 52/62 = 0.839 [0.73, 0.91] | 52/54 = 0.963 [0.87, 0.99] | c.published-right.floor pass (0.963 vs 0.95); c.published-right.target FAIL (0.963 vs 0.98); c.found.floor pass (0.839 vs 0.7); c.found.target FAIL (0.839 vs 0.85); c.events-recall.target pass (0.984 vs 0.6); c.events-precision.floor pass (0.984 vs 0.95) |

## Each Source (diagnostic, not judged)

| Run | Source | ③ Found | ③ Published right | ① Events recall | ① Events precision |
| --- | --- | --- | --- | --- | --- |
| before-k1 | SNU Now | 25/30 = 0.833 [0.66, 0.93] | 25/42 = 0.595 [0.44, 0.73] | 35/36 = 0.972 [0.86, 1.00] | 35/39 = 0.897 [0.76, 0.96] |
| before-k1 | extra.snu | 25/32 = 0.781 [0.61, 0.89] | 25/41 = 0.610 [0.46, 0.74] | 27/27 = 1.000 [0.88, 1.00] | 27/32 = 0.844 [0.68, 0.93] |
| before-k2 | SNU Now | 27/30 = 0.900 [0.74, 0.97] | 27/39 = 0.692 [0.54, 0.81] | 36/36 = 1.000 [0.90, 1.00] | 36/39 = 0.923 [0.80, 0.97] |
| before-k2 | extra.snu | 24/32 = 0.750 [0.58, 0.87] | 24/36 = 0.667 [0.50, 0.80] | 27/27 = 1.000 [0.88, 1.00] | 27/32 = 0.844 [0.68, 0.93] |
| before-k3 | SNU Now | 27/30 = 0.900 [0.74, 0.97] | 27/44 = 0.614 [0.47, 0.74] | 35/36 = 0.972 [0.86, 1.00] | 35/38 = 0.921 [0.79, 0.97] |
| before-k3 | extra.snu | 25/32 = 0.781 [0.61, 0.89] | 25/39 = 0.641 [0.48, 0.77] | 27/27 = 1.000 [0.88, 1.00] | 27/32 = 0.844 [0.68, 0.93] |
| after3-k1 | SNU Now | 27/30 = 0.900 [0.74, 0.97] | 27/32 = 0.844 [0.68, 0.93] | 36/36 = 1.000 [0.90, 1.00] | 36/37 = 0.973 [0.86, 1.00] |
| after3-k1 | extra.snu | 26/32 = 0.813 [0.65, 0.91] | 26/26 = 1.000 [0.87, 1.00] | 26/27 = 0.963 [0.82, 0.99] | 26/27 = 0.963 [0.82, 0.99] |
| after3-k2 | SNU Now | 27/30 = 0.900 [0.74, 0.97] | 27/27 = 1.000 [0.88, 1.00] | 35/36 = 0.972 [0.86, 1.00] | 35/35 = 1.000 [0.90, 1.00] |
| after3-k2 | extra.snu | 26/32 = 0.813 [0.65, 0.91] | 26/26 = 1.000 [0.87, 1.00] | 26/27 = 0.963 [0.82, 0.99] | 26/27 = 0.963 [0.82, 0.99] |
| after3-k3 | SNU Now | 27/30 = 0.900 [0.74, 0.97] | 27/32 = 0.844 [0.68, 0.93] | 36/36 = 1.000 [0.90, 1.00] | 36/37 = 0.973 [0.86, 1.00] |
| after3-k3 | extra.snu | 30/32 = 0.938 [0.80, 0.98] | 30/30 = 1.000 [0.89, 1.00] | 26/27 = 0.963 [0.82, 0.99] | 26/26 = 1.000 [0.87, 1.00] |
| final-k1 | SNU Now | 27/30 = 0.900 [0.74, 0.97] | 27/32 = 0.844 [0.68, 0.93] | 36/36 = 1.000 [0.90, 1.00] | 36/37 = 0.973 [0.86, 1.00] |
| final-k1 | extra.snu | 26/32 = 0.813 [0.65, 0.91] | 26/26 = 1.000 [0.87, 1.00] | 26/27 = 0.963 [0.82, 0.99] | 26/27 = 0.963 [0.82, 0.99] |
| final-k2 | SNU Now | 27/30 = 0.900 [0.74, 0.97] | 27/27 = 1.000 [0.88, 1.00] | 35/36 = 0.972 [0.86, 1.00] | 35/35 = 1.000 [0.90, 1.00] |
| final-k2 | extra.snu | 26/32 = 0.813 [0.65, 0.91] | 26/26 = 1.000 [0.87, 1.00] | 26/27 = 0.963 [0.82, 0.99] | 26/27 = 0.963 [0.82, 0.99] |
| final-k3 | SNU Now | 27/30 = 0.900 [0.74, 0.97] | 27/32 = 0.844 [0.68, 0.93] | 36/36 = 1.000 [0.90, 1.00] | 36/37 = 0.973 [0.86, 1.00] |
| final-k3 | extra.snu | 30/32 = 0.938 [0.80, 0.98] | 30/30 = 1.000 [0.89, 1.00] | 26/27 = 0.963 [0.82, 0.99] | 26/26 = 1.000 [0.87, 1.00] |
| fix45-k1 | SNU Now | 27/30 = 0.900 [0.74, 0.97] | 27/27 = 1.000 [0.88, 1.00] | 36/36 = 1.000 [0.90, 1.00] | 36/36 = 1.000 [0.90, 1.00] |
| fix45-k1 | extra.snu | 25/32 = 0.781 [0.61, 0.89] | 25/29 = 0.862 [0.69, 0.95] | 26/27 = 0.963 [0.82, 0.99] | 26/27 = 0.963 [0.82, 0.99] |
| fix45-k2 | SNU Now | 26/30 = 0.867 [0.70, 0.95] | 26/31 = 0.839 [0.67, 0.93] | 36/36 = 1.000 [0.90, 1.00] | 36/37 = 0.973 [0.86, 1.00] |
| fix45-k2 | extra.snu | 25/32 = 0.781 [0.61, 0.89] | 25/25 = 1.000 [0.87, 1.00] | 26/27 = 0.963 [0.82, 0.99] | 26/27 = 0.963 [0.82, 0.99] |
| fix45-k3 | SNU Now | 27/30 = 0.900 [0.74, 0.97] | 27/27 = 1.000 [0.88, 1.00] | 36/36 = 1.000 [0.90, 1.00] | 36/36 = 1.000 [0.90, 1.00] |
| fix45-k3 | extra.snu | 25/32 = 0.781 [0.61, 0.89] | 25/27 = 0.926 [0.77, 0.98] | 26/27 = 0.963 [0.82, 0.99] | 26/27 = 0.963 [0.82, 0.99] |

## Efficiency per call (calls of the Judgement: the 69 posts the rules do not fully read, per run)

| Variant | Calls | API calls | Input tokens (mean) | Output tokens (mean) | Latency p50 [95% CI] | p95 [95% CI] | Cost | Prompt hash |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| before | 207 | 207 | 2851 | 855 | 4.3 s [3.8, 4.8] | 11.4 s [9.7, 12.5] | $0.148 | 240535135647 |
| fixed | 213 | 213 | 3067 | 716 | 3.5 s [3.2, 3.9] | 9.4 s [8.6, 13.0] | $0.142 | 00a1ec921f6f |
| after review | 213 | 213 | 3067 | 716 | 3.5 s [3.2, 3.9] | 9.4 s [8.6, 13.0] | $0.142 | 00a1ec921f6f |
| fixes 4-5 | 213 | 213 | 3067 | 722 | 3.8 s [3.3, 4.1] | 10.1 s [8.8, 12.6] | $0.142 | 00a1ec921f6f |
