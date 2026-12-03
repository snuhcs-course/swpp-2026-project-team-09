# Walking: our table, the straight line and Kakao against the stopwatch

Run 2026-12-03T13:40:03.167Z at commit 84ea049d2, on seed/walking-table.json. Kakao's answers: kakao/2026-12-03.json, 129 calls on 2026-12-03.

Error = estimate − walked. The threshold, declared on 2026-11-01, is the bold ±2-minute column (at least 70%) with the MAE below the straight-line baseline's. The other columns are diagnostics; the tolerance revised on 2026-11-05, min(25%, 2 minutes), is not a pass/fail line. Intervals: 95% percentile bootstrap, 10,000 resamples of the walks.

![Cumulative share of walks within x minutes](walking-compare-2026-12-03-84ea049d2.svg)

## The 30 stopwatch walks

| Estimate                       |   n |      MAE (95% CI) | ±1 min | **±2 min** (95% CI) | ±3 min | ±5 min | ±10% | ±20% | ±30% | shown >1 min shorter (late; 95% CI) | shown >1 min longer | mean error |
| ------------------------------ | --: | ----------------: | -----: | ------------------: | -----: | -----: | ---: | ---: | ---: | ----------------------------------: | ------------------: | ---------: |
| our table                      |  30 |   84.9 s (58–116) |    50% |   **80%** (63%–93%) |    87% |    97% |  20% |  27% |  57% |                         7% (0%–17%) |                 43% |       60 s |
| straight-line baseline         |  30 |  124.6 s (89–176) |    20% |   **60%** (43%–77%) |    90% |    97% |  10% |  13% |  20% |                         3% (0%–10%) |                 77% |      114 s |
| Kakao walking route            |  30 | 260.6 s (205–322) |     3% |    **20%** (7%–33%) |    40% |    67% |   0% |   0% |   0% |                          0% (0%–0%) |                 97% |      261 s |
| Kakao's path at our flat speed |  30 |   97.3 s (70–128) |    40% |   **73%** (57%–87%) |    83% |    97% |  10% |  30% |  47% |                          0% (0%–0%) |                 60% |       89 s |

By kind of pair (long: 700 m or more in a straight line; uphill and downhill: a rise of 15 m or more between the
ends). The groups are small, so read the shares as counts; no intervals here.

| Kind     |   n | Estimate                       |   MAE | within ±2 min | shown >1 min shorter | mean error |
| -------- | --: | ------------------------------ | ----: | ------------: | -------------------: | ---------: |
| flat     |  17 | our table                      |  58 s |           88% |                   0% |       51 s |
| flat     |  17 | straight-line baseline         | 106 s |           59% |                   6% |       91 s |
| flat     |  17 | Kakao walking route            | 210 s |           24% |                   0% |      210 s |
| flat     |  17 | Kakao's path at our flat speed |  97 s |           76% |                   0% |       97 s |
| uphill   |   6 | our table                      |  95 s |           83% |                   0% |       95 s |
| uphill   |   6 | straight-line baseline         |  81 s |           67% |                   0% |       76 s |
| uphill   |   6 | Kakao walking route            | 252 s |           17% |                   0% |      252 s |
| uphill   |   6 | Kakao's path at our flat speed |  83 s |           67% |                   0% |       63 s |
| downhill |   4 | our table                      | 108 s |           75% |                  25% |       71 s |
| downhill |   4 | straight-line baseline         | 112 s |           75% |                   0% |      109 s |
| downhill |   4 | Kakao walking route            | 211 s |           25% |                   0% |      211 s |
| downhill |   4 | Kakao's path at our flat speed |  62 s |          100% |                   0% |       46 s |
| long     |   3 | our table                      | 189 s |           33% |                  33% |       30 s |
| long     |   3 | straight-line baseline         | 336 s |           33% |                   0% |      322 s |
| long     |   3 | Kakao walking route            | 629 s |            0% |                   0% |      629 s |
| long     |   3 | Kakao's path at our flat speed | 177 s |           33% |                   0% |      151 s |

| Pair | Kind     | Walked s | Table s | Baseline s | Kakao s | Kakao m |
| ---: | -------- | -------: | ------: | ---------: | ------: | ------: |
|    1 | uphill   |      187 |     226 |        266 |     304 |     277 |
|    2 | flat     |      102 |      96 |        180 |     215 |     186 |
|    3 | flat     |      154 |     206 |        284 |     306 |     309 |
|    4 | uphill   |      182 |     249 |        215 |     353 |     305 |
|    5 | uphill   |      516 |     625 |        503 |     828 |     638 |
|    6 | uphill   |      121 |     238 |        211 |     384 |     265 |
|    7 | downhill |      115 |     168 |        211 |     319 |     311 |
|    8 | downhill |      390 |     441 |        615 |     710 |     680 |
|    9 | flat     |       80 |     111 |        136 |     489 |     460 |
|   10 | flat     |      311 |     379 |        478 |     517 |     539 |
|   11 | downhill |      330 |     583 |        450 |     580 |     476 |
|   12 | flat     |      158 |     171 |        238 |     403 |     340 |
|   13 | flat     |      205 |     160 |        283 |     412 |     449 |
|   14 | flat     |       58 |      91 |        166 |     159 |     180 |
|   15 | flat     |      582 |     644 |        459 |     944 |     924 |
|   16 | downhill |      224 |     150 |        218 |     294 |     268 |
|   17 | flat     |       97 |      94 |        137 |     222 |     198 |
|   18 | flat     |      109 |     220 |        203 |     405 |     430 |
|   19 | flat     |      119 |     130 |        189 |     226 |     186 |
|   20 | uphill   |      194 |     359 |        317 |     535 |     533 |
|   21 | flat     |      221 |     233 |        387 |     365 |     408 |
|   22 | long     |     1074 |    1387 |       1338 |    1758 |    1444 |
|   23 | long     |     1149 |    1164 |       1872 |    1853 |    2078 |
|   24 | long     |     1140 |     901 |       1120 |    1638 |    1806 |
|   25 | uphill   |      264 |     339 |        410 |     574 |     554 |
|   26 | flat     |      103 |     236 |        179 |     259 |     174 |
|   27 | flat     |      186 |     431 |        316 |     340 |     331 |
|   28 | flat     |      151 |     186 |        290 |     660 |     616 |
|   29 | flat     |       77 |     180 |        247 |     309 |     314 |
|   30 | flat     |       70 |      85 |        164 |     125 |     139 |

## Our table against Kakao on 99 sampled pairs (no walk)

99 pairs drawn with seed "kakao-sample-2026-12-03", 11 in each cell of straight line × rise; 0 without a Kakao route.

- Kakao's implied pace: Σ distance / Σ time = **0.979 m/s** (3.53 km/h); per pair, median 0.990 m/s, from 0.644 to 1.198. Ours on the flat: 1.397 m/s (5.03 km/h), slower uphill and faster gently downhill by Tobler's function.
- Raw times, ours / Kakao's: median 0.64; within ±20% on 9%.
- Path lengths, ours / Kakao's (no pace in it): median 0.89; within ±10% on 45%, within ±20% on 71%.
- Times at a common speed (Kakao's length at our flat speed, against our time): median 0.89; within ±20% on 70%. What is left is route and slope, not pace.

| Cell         |   n | median time ratio ours/Kakao | median length ratio ours/Kakao | median common-speed ratio |
| ------------ | --: | ---------------------------: | -----------------------------: | ------------------------: |
| long down    |  11 |                         0.65 |                           0.96 |                      0.85 |
| long level   |  11 |                         0.63 |                           0.89 |                      0.89 |
| long up      |  11 |                         0.71 |                           0.93 |                      1.01 |
| medium down  |  11 |                         0.54 |                           0.88 |                      0.75 |
| medium level |  11 |                         0.67 |                           0.91 |                      0.91 |
| medium up    |  11 |                         0.71 |                           0.94 |                      1.06 |
| short down   |  11 |                         0.60 |                           0.92 |                      0.82 |
| short level  |  11 |                         0.54 |                           0.76 |                      0.72 |
| short up     |  11 |                         0.64 |                           0.78 |                      1.00 |

Where the two paths differ most in length:

| Pair | From                        | To                          | Straight m | Rise m | Our path m | Kakao path m | Our s | Kakao s |
| ---- | --------------------------- | --------------------------- | ---------: | -----: | ---------: | -----------: | ----: | ------: |
| S92  | 67동 NH농협두레문예관       | 17동 법학관2                |        204 |   10.4 |        247 |          658 |   205 |     695 |
| S85  | 105-2동 유전공학연구소 신관 | 141동 약학관4               |        188 |    9.8 |        269 |          652 |   219 |     696 |
| S75  | 76동 제4식당(서당골)        | 6동 인문관5                 |        104 |  -10.8 |        116 |          274 |    81 |     270 |
| S86  | 30-1동 위험물옥내저장소     | 34동 공학관5                |         91 |    5.8 |        120 |          283 |   102 |     303 |
| S44  | 65동 교수회관               | 14동 인문관7                |        361 |  -40.0 |        964 |          491 |   597 |     580 |
| S77  | 21-1동 약대시약창고         | 23동 자연과학관5            |        146 |  -14.4 |        190 |          367 |   125 |     399 |
| S78  | 52동 예술관(미대)3          | 140-1동 국제대학원2         |        138 |    9.4 |        175 |          330 |   151 |     348 |
| S51  | 76-1동 주차건물             | 19동 자연과학관2            |        605 |    9.3 |        743 |         1130 |   556 |    1095 |
| S35  | 138동 컴퓨터연구소          | 903동 (관악사)대학원 생활관 |        637 |  -37.6 |        683 |         1030 |   418 |     882 |
| S87  | 53동 예술관(음대)1          | 14동 인문관7                |        272 |    8.6 |        392 |          586 |   303 |     609 |
| S89  | 58동 SK경영관               | 68-1동 신림변전소           |        274 |   11.9 |        293 |          438 |   242 |     463 |
| S43  | 904동 (관악사)대학원 생활관 | 20동 약학관3                |        461 |  -12.9 |        665 |          979 |   445 |     896 |
