# Shuttle arrival methods and waits, 2026-11-02

Run 2026-12-03T13:47:53.851Z at commit b4cd7151e-dirty. 2246 lead samples, 08–19. In-sample: rides, dwells and samples all come from 2026-11-02; 2026-11-03 was not read.

Early = the car came more than a minute before the time said (a User who comes then misses it). Late = more than a minute after. "New state": whether the server would need to keep, per car, when it was first seen at its stop; today it keeps only the latest set.

| Method                                                                              | new state | 10 min: ±2 | 10 min: early | 5 min: ±2 | 5 min: early | 2 min: ±2 | 2 min: early | all: MAE s |    ±1 |    ±2 |    ±3 |    ±5 | all: early | all: late |
| ----------------------------------------------------------------------------------- | --------- | ---------: | ------------: | --------: | -----------: | --------: | -----------: | ---------: | ----: | ----: | ----: | ----: | ---------: | --------: |
| (a) today: shuttleTrip, median ride from now                                        | no        |      41.0% |     **10.4%** |     76.9% |    **16.1%** |     92.4% |    **20.3%** |         86 | 62.8% | 78.5% | 87.4% | 94.2% |  **17.1%** |     20.0% |
| (a′) the same, rebuilt here (check: equals a)                                       | no        |      41.0% |     **10.4%** |     76.9% |    **16.1%** |     92.4% |    **20.3%** |         86 | 62.8% | 78.5% | 87.4% | 94.2% |  **17.1%** |     20.0% |
| (c) median ride from now, the 25th-percentile ride                                  | no        |      39.0% |      **6.1%** |     75.3% |    **10.2%** |     95.6% |    **11.0%** |         87 | 64.8% | 79.0% | 86.8% | 93.7% |   **9.9%** |     25.3% |
| (b) median ride from the car’s first set at its stop                                | yes       |       3.8% |      **0.0%** |     56.8% |     **2.0%** |     97.6% |     **4.8%** |        142 | 40.4% | 67.3% | 75.7% | 87.5% |   **2.9%** |     56.6% |
| (b + dwell) as b, no earlier than now + ride − usual dwell                          | yes       |      33.8% |      **2.6%** |     73.2% |     **4.1%** |     96.6% |     **6.2%** |         98 | 61.3% | 77.9% | 84.1% | 91.9% |   **4.9%** |     33.8% |
| (b + dwell + parked) as above, a car standing ≥ 10 min at 정문/38동/신소재 left out | yes       |      60.1% |      **6.6%** |     82.8% |     **6.5%** |     95.3% |     **7.8%** |         77 | 70.8% | 85.0% | 89.4% | 94.3% |   **7.1%** |     22.0% |
| (b + dwell + parked, 40th pct) as above, 40th-percentile rides                      | yes       |      59.2% |      **5.8%** |     82.7% |     **6.3%** |     95.4% |     **7.2%** |         80 | 67.6% | 84.9% | 89.2% | 94.3% |   **6.6%** |     25.7% |
| (b + dwell + parked, 25th pct) as above, 25th-percentile rides                      | yes       |      57.2% |      **5.5%** |     79.4% |     **5.5%** |     94.5% |     **7.6%** |         91 | 58.4% | 82.9% | 88.1% | 94.0% |   **6.5%** |     35.2% |

Usual dwell per stop (median, seconds, stops 0–13): 105, 30, 75, 60, 30, 165, 105, 75, 30, 60, 105, 15, 30, 60.

## Waits on 2026-11-02 against the fallback

Average wait of a rider who comes at a random moment, Σh² / (2Σh), in seconds. R11 keeps only headways the cleaning trusts: on this day it drops all of 08–11, where cars came into service mid-morning (R9, "first seen mid-day"). The looser column takes every gap between two arrivals at a stop.

| Band  | fallback | observed, R11 kept headways | observed, all arrival gaps (no drop rule) | median kept headway | headways kept |
| ----- | -------: | --------------------------: | ----------------------------------------: | ------------------: | ------------: |
| 08-11 |      210 |                           – |                                       336 |                   – |             0 |
| 11-14 |      210 |                         289 |                                       293 |                 390 |           247 |
| 14-17 |      210 |                         347 |                                       355 |                 600 |           230 |
| 17-19 |      210 |                         311 |                                       340 |                 450 |           109 |
| 19-21 |      600 |                           – |                              no car moved |                   – |             0 |

| Stop | 08-11 | 11-14 | 14-17 | 17-19 | 19-21 |
| ---: | ----: | ----: | ----: | ----: | ----: |
|    0 |     – |   262 |   341 |   284 |     – |
|    1 |     – |   268 |   340 |   286 |     – |
|    2 |     – |   283 |   346 |   360 |     – |
|    3 |     – |   285 |   348 |   365 |     – |
|    4 |     – |   289 |   343 |   373 |    26 |
|    5 |     – |   277 |   318 |   258 |     – |
|    6 |     – |   294 |   341 |   300 |     – |
|    7 |     – |   299 |   360 |   300 |     – |
|    8 |     – |   300 |   343 |   315 |     – |
|    9 |     – |   300 |   345 |   309 |     – |
|   10 |     – |   302 |   352 |   300 |     – |
|   11 |     – |   303 |   359 |   298 |     – |
|   12 |     – |   291 |   365 |   298 |     – |
|   13 |     – |   291 |   366 |   299 |     – |
