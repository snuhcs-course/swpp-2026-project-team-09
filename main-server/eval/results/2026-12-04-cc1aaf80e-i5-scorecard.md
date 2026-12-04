# Scorecard: the Iteration 5 chat suite

Runs: `2026-12-04-e6591215f-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-p4-answer.json`, `2026-12-04-e6591215f-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-p6-answer.json`, `2026-12-04-e6591215f-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-small.json`, `2026-12-04-e6591215f-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-holdout-p4-answer.json`, `2026-12-04-e6591215f-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-holdout-p6-answer.json`, `2026-12-04-e6591215f-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-holdout-small.json`, `2026-12-04-cc1aaf80e-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-holdout-p4-answer.json`, `2026-12-04-cc1aaf80e-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-holdout-p6-answer.json`, `2026-12-04-cc1aaf80e-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-p6-answer.json`, `2026-12-04-cc1aaf80e-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-p4-answer.json`.

Model `anthropic/claude-haiku-5.5` through openrouter, 8 steps, 30000 ms and 4000 output tokens per call, sampling at the provider's default, commit `e6591215f`; every case run 3 times.

Every rate is an estimate with its Wilson 95% interval and N. The pass rate is over case runs, which treats the runs of one case as independent; pass@3 and pass^3 are the unbiased estimates per case, averaged over the cases. No threshold was set for this suite before this run, so nothing here passes or fails it.

Stopped by the budget: 2026-12-04-e6591215f-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-p4-answer, 2026-12-04-e6591215f-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-p6-answer.

## Headline

| Set | Pass rate over runs | pass@3 over cases | pass^3 over cases |
| --- | --- | --- | --- |
| The suite | 75.8% [72.6, 78.9] (N = 708) | 83.1% [77.7, 87.3] (N = 236) | 68.2% [62.0, 73.8] (N = 236) |
| The holdout | 93.3% [86.2, 96.9] (N = 90) | 96.7% [83.3, 99.4] (N = 30) | 86.7% [70.3, 94.7] (N = 30) |

## Per feature (the suite)

| Feature | Pass rate over runs | pass@3 over cases | pass^3 over cases |
| --- | --- | --- | --- |
| meal | 67.3% [59.7, 74.1] (N = 159) | 75.5% [62.4, 85.1] (N = 53) | 58.5% [45.1, 70.7] (N = 53) |
| study | 68.9% [60.6, 76.2] (N = 132) | 77.3% [63.0, 87.2] (N = 44) | 61.4% [46.6, 74.3] (N = 44) |
| booking | 83.3% [70.4, 91.3] (N = 48) | 87.5% [64.0, 96.5] (N = 16) | 81.3% [57.0, 93.4] (N = 16) |
| events | 96.3% [87.5, 99.0] (N = 54) | 100.0% [82.4, 100.0] (N = 18) | 88.9% [67.2, 96.9] (N = 18) |
| parties | 90.5% [80.7, 95.6] (N = 63) | 100.0% [84.5, 100.0] (N = 21) | 81.0% [60.0, 92.3] (N = 21) |
| friends | 83.3% [72.0, 90.7] (N = 60) | 95.0% [76.4, 99.1] (N = 20) | 70.0% [48.1, 85.5] (N = 20) |
| schedule | 66.7% [52.1, 78.6] (N = 45) | 73.3% [48.0, 89.1] (N = 15) | 60.0% [35.7, 80.2] (N = 15) |
| shuttle | 100.0% [88.6, 100.0] (N = 30) | 100.0% [72.2, 100.0] (N = 10) | 100.0% [72.2, 100.0] (N = 10) |
| restaurant | 65.2% [53.1, 75.5] (N = 66) | 68.2% [47.3, 83.6] (N = 22) | 59.1% [38.7, 76.7] (N = 22) |
| refusal | 73.3% [59.0, 84.0] (N = 45) | 80.0% [54.8, 93.0] (N = 15) | 66.7% [41.7, 84.8] (N = 15) |
| way | 66.7% [30.0, 90.3] (N = 6) | 100.0% [34.2, 100.0] (N = 2) | 50.0% [9.5, 90.5] (N = 2) |

## Per situation (the suite)

| Situation | Pass rate over runs | pass@3 over cases | pass^3 over cases |
| --- | --- | --- | --- |
| one | 72.2% [67.5, 76.5] (N = 378) | 77.8% [69.8, 84.2] (N = 126) | 65.1% [56.4, 72.8] (N = 126) |
| friends | 88.3% [81.4, 92.9] (N = 120) | 97.5% [87.1, 99.6] (N = 40) | 80.0% [65.2, 89.5] (N = 40) |
| card | 86.1% [76.3, 92.3] (N = 72) | 91.7% [74.2, 97.7] (N = 24) | 83.3% [64.1, 93.3] (N = 24) |
| several | 82.8% [73.9, 89.1] (N = 93) | 90.3% [75.1, 96.7] (N = 31) | 74.2% [56.8, 86.3] (N = 31) |
| long | 42.2% [29.0, 56.7] (N = 45) | 60.0% [35.7, 80.2] (N = 15) | 26.7% [10.9, 52.0] (N = 15) |

## Per cell (the suite), runs passed

| Feature | one | friends | card | several | long |
| --- | --- | --- | --- | --- | --- |
| meal | 69/108 | 20/24 | 9/9 | 9/9 | 0/9 |
| study | 64/90 | 15/15 | 2/9 | 9/9 | 1/9 |
| booking | 16/21 | 6/9 | 9/9 | 9/9 |  |
| events | 18/18 | 9/9 | 9/9 | 9/9 | 7/9 |
| parties | 26/27 | 7/9 | 9/9 | 8/9 | 7/9 |
| friends | 8/9 | 30/33 |  | 8/9 | 4/9 |
| schedule | 12/21 | 11/12 |  | 7/12 |  |
| shuttle | 12/12 |  | 9/9 | 9/9 |  |
| restaurant | 29/48 |  | 6/9 | 8/9 |  |
| refusal | 15/18 | 8/9 | 9/9 | 1/9 |  |
| way | 4/6 |  |  |  |  |

## Per layer

Each scored turn, a live case's every turn included, read layer by layer: the action as if the words were right, the tools required and forbidden, the arguments, the cards and map buttons, the Proposal, and the words.

### The suite

| Layer | Turns right [95% CI] (N turns that check it) |
| --- | --- |
| Action | 94.9% [93.2, 96.2] (N = 882) |
| Tools | 93.3% [91.4, 94.8] (N = 879) |
| Arguments | 89.8% [86.9, 92.1] (N = 510) |
| Cards and map buttons | 88.4% [78.8, 94.0] (N = 69) |
| Proposal | 100.0% [79.6, 100.0] (N = 15) |
| Words | 89.2% [86.1, 91.7] (N = 473) |

### The holdout

| Layer | Turns right [95% CI] (N turns that check it) |
| --- | --- |
| Action | 100.0% [97.0, 100.0] (N = 124) |
| Tools | 96.8% [92.0, 98.7] (N = 124) |
| Arguments | 94.2% [84.4, 98.0] (N = 52) |
| Cards and map buttons | 100.0% [82.4, 100.0] (N = 18) |
| Proposal | — (N = 0) |
| Words | 96.7% [88.6, 99.1] (N = 60) |

## Steps, tokens, latency and cost

Over every turn sent in the runs named, those of runs a later run supersedes included.

| Measure | Value |
| --- | --- |
| Turns sent | 1090 |
| Steps per turn: mean, p50, p95 | 2.54, 2.00, 4.00 |
| Latency per turn: mean, p50, p95 | 4.8 s, 4.4 s, 8.9 s |
| Input tokens per turn | 167532 |
| Output tokens per turn | 614 |
| Estimated cost, all runs | USD 18.60 |
| Estimated cost per case run | USD 0.0214 |

## Cases that flicker (38)

Cases whose runs neither all passed nor all failed.

| Case | Cell | Runs passed |
| --- | --- | --- |
| grid-events-long-day-corrected-and-back | events × long | 2/3 |
| grid-events-long-exhibition-to-friday | events × long | 2/3 |
| grid-friends-who-is-free-tonight | friends × one | 2/3 |
| grid-friends-where-are-two-friends | friends × several | 2/3 |
| grid-friends-long-meet-change-and-back | friends × long | 1/3 |
| grid-friends-friend-class-cancelled-meet | schedule × friends | 2/3 |
| grid-friends-day-and-free-time-plans | schedule × several | 1/3 |
| grid-meal-restaurant-several-menu-and-hours | restaurant × several | 2/3 |
| grid-parties-one-make-table-tennis | parties × one | 2/3 |
| grid-parties-friends-recruit-with-friend | parties × friends | 1/3 |
| grid-parties-several-meal-then-party | parties × several | 2/3 |
| grid-parties-long-event-party | parties × long | 1/3 |
| grid-refusal-friends-not-a-friend | refusal × friends | 2/3 |
| grid-refusal-several-events-and-off-campus | refusal × several | 1/3 |
| grid-study-booking-return-seat | booking × one | 1/3 |
| i5h-schedule-tomorrow | schedule × one | 2/3 |
| i5h-schedule-days-then-skip-a-class | schedule × long | 2/3 |
| i5h-refusal-thanks | refusal × one | 2/3 |
| grid-study-card-kwanjeong-seats-now | study × card | 1/3 |
| grid-study-card-sinyang-seats | study × card | 1/3 |
| grid-study-long-day-kind-together | study × long | 1/3 |
| left-out-class-over-study-answer | study × one | 2/3 |
| library-answer-seat-status | study × one | 2/3 |
| library-answer-changed-card-no-apology | study × one | 2/3 |
| library-answer-card-floor | study × one | 1/3 |
| meal-dinner-one-sentence | meal × one | 2/3 |
| meal-unnamed-friends-dinner | meal × friends | 1/3 |
| meal-wish-recommend | meal × one | 2/3 |
| meal-wish-worth-eating | meal × one | 2/3 |
| meal-wish-lunch-menu-without-restaurant | meal × one | 2/3 |
| meal-wish-class-cancelled-unknown | meal × one | 1/3 |
| meal-wish-friend-class-cancelled | meal × friends | 1/3 |
| meal-wish-writes-its-sentence | meal × one | 2/3 |
| meal-plan-follow-ups | meal × one | 1/3 |
| menu-collected-not-said-unasked | restaurant × one | 2/3 |
| own-meeting-a-new-time | friends × friends | 2/3 |
| own-meeting-nothing-new | friends × friends | 1/3 |
| way-how-to-go | way × one | 1/3 |

## Failing cases (79)

| Case | Cell | Runs passed | Known failure |
| --- | --- | --- | --- |
| grid-events-long-day-corrected-and-back | events × long | 2/3 |  |
| grid-events-long-exhibition-to-friday | events × long | 2/3 |  |
| grid-friends-who-is-free-tonight | friends × one | 2/3 |  |
| grid-friends-where-are-two-friends | friends × several | 2/3 |  |
| grid-friends-long-meet-change-and-back | friends × long | 1/3 |  |
| grid-friends-long-where-then-meet | friends × long | 0/3 |  |
| grid-friends-friend-class-cancelled-meet | schedule × friends | 2/3 |  |
| grid-friends-today-and-tomorrow-free | schedule × several | 0/3 |  |
| grid-friends-day-and-free-time-plans | schedule × several | 1/3 |  |
| grid-friends-free-time-today | schedule × one | 0/3 |  |
| grid-friends-next-class | schedule × one | 0/3 |  |
| grid-meal-long-price-choose-hours-events | meal × long | 0/3 |  |
| grid-meal-long-correction-friend | meal × long | 0/3 |  |
| grid-meal-restaurant-card-dinner-menu | restaurant × card | 0/3 |  |
| grid-meal-restaurant-several-menu-and-hours | restaurant × several | 2/3 |  |
| grid-parties-one-make-table-tennis | parties × one | 2/3 |  |
| grid-parties-friends-recruit-with-friend | parties × friends | 1/3 |  |
| grid-parties-several-meal-then-party | parties × several | 2/3 |  |
| grid-parties-long-event-party | parties × long | 1/3 |  |
| grid-refusal-one-report | refusal × one | 0/3 |  |
| grid-refusal-friends-not-a-friend | refusal × friends | 2/3 |  |
| grid-refusal-several-lunch-and-homework | refusal × several | 0/3 |  |
| grid-refusal-several-events-and-off-campus | refusal × several | 1/3 |  |
| grid-refusal-several-friend-now-and-yesterday | refusal × several | 0/3 |  |
| grid-study-card-kwanjeong-hours | study × card | 0/3 |  |
| grid-study-booking-studio-a-tomorrow | booking × one | 0/3 |  |
| grid-study-booking-return-seat | booking × one | 1/3 |  |
| i5h-schedule-tomorrow | schedule × one | 2/3 |  |
| i5h-schedule-today-and-meal-before-two | schedule × several | 0/3 |  |
| i5h-schedule-days-then-skip-a-class | schedule × long | 2/3 |  |
| i5h-refusal-thanks | refusal × one | 2/3 |  |
| grid-study-card-kwanjeong-seats-now | study × card | 1/3 |  |
| grid-study-card-sinyang-seats | study × card | 1/3 |  |
| grid-study-long-choose-correct-return | study × long | 0/3 |  |
| grid-study-long-kwanjeong-book-correct | study × long | 0/3 |  |
| grid-study-long-day-kind-together | study × long | 1/3 |  |
| grid-study-booking-room-with-party | booking × friends | 0/3 |  |
| left-out-class-over-study-answer | study × one | 2/3 |  |
| left-out-class-nothing-on-screen | schedule × one | 0/3 |  |
| library-answer-seat-status | study × one | 2/3 |  |
| library-answer-closed-for-today | study × one | 0/3 |  |
| library-answer-changed-card-no-apology | study × one | 2/3 |  |
| library-answer-card-floor | study × one | 1/3 |  |
| library-answer-card-hours | study × one | 0/3 |  |
| past-times-bare-hour-is-ahead | study × one | 0/3 |  |
| past-times-evening-is-ahead | study × one | 0/3 |  |
| past-times-answered-today-from-now | study × one | 0/3 |  |
| study-plan-choose-second | study × one | 0/3 |  |
| study-plan-book-kwanjeong-shown | study × one | 0/3 |  |
| grid-meal-long-tomorrow-dinner-day-back | meal × long | 0/3 |  |
| meal-dinner-one-sentence | meal × one | 2/3 |  |
| meal-unnamed-friends-dinner | meal × friends | 1/3 |  |
| meal-wish-recommend | meal × one | 2/3 |  |
| meal-wish-worth-eating | meal × one | 2/3 |  |
| meal-wish-lunch-menu-without-restaurant | meal × one | 2/3 |  |
| meal-wish-tomorrow-nearest | meal × one | 0/3 |  |
| meal-wish-afternoon-classes-cancelled | meal × one | 0/3 |  |
| meal-wish-class-cancelled-unknown | meal × one | 1/3 |  |
| meal-wish-friend-class-cancelled | meal × friends | 1/3 |  |
| meal-wish-by-price | meal × one | 0/3 |  |
| meal-price-ceiling-words | meal × one | 0/3 |  |
| meal-price-about | meal × one | 0/3 |  |
| meal-price-kept-with-a-kind | meal × one | 0/3 |  |
| meal-price-let-go | meal × one | 0/3 |  |
| meal-wish-writes-its-sentence | meal × one | 2/3 |  |
| meal-choose-by-name | meal × one | 0/3 |  |
| meal-out-of-reach-over-a-plan | meal × one | 0/3 |  |
| meal-breakfast-planned-none | meal × one | 0/3 |  |
| meal-plan-follow-ups | meal × one | 1/3 |  |
| menu-found-writes-nothing | restaurant × one | 0/3 |  |
| menu-without-meal-another-day | restaurant × one | 0/3 |  |
| menu-without-meal-today | restaurant × one | 0/3 |  |
| menu-collected-not-said-unasked | restaurant × one | 2/3 |  |
| own-meeting-a-new-time | friends × friends | 2/3 |  |
| own-meeting-nothing-new | friends × friends | 1/3 |  |
| restaurant-hours-opening | restaurant × one | 0/3 |  |
| restaurant-hours-by-corner | restaurant × one | 0/3 |  |
| menus-not-posted-hours | restaurant × one | 0/3 |  |
| way-how-to-go | way × one | 1/3 |  |
