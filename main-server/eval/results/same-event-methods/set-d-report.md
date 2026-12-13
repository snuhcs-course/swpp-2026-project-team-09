# Set D: the same-event step's test run (2026-12-04)

This is the one run declared in `eval/collection/README.md` under "Set D, the test run". The declaration was pushed as `19e0b04f1` and the harness change as `dc209b6d7`, both before the run. The method is the step as shipped in `5.0/Main` at `386996e71`, run three times (`chosen-r1` to `chosen-r3`) through OpenRouter with `anthropic/claude-haiku-5.5`. Each post's Judgement is the first of set C's saved reads with the merged prompt. No post lacked one.

Labels are agents'; no person has checked them. "Seen" is the 30 pairs of the calibration sheet: the agent that built the method saw them after the method was settled, and all 6 true pairs are among them. "Unseen" is the other 85.

## Rates (95% Wilson intervals)

| Subset | Kind | N pairs | p | pass@3 | pass^3 |
| --- | --- | --- | --- | --- | --- |
| all 115 | True pairs, merged | 6 | 6/18 (0.16–0.56) | 2/6 (0.10–0.70) | 2/6 (0.10–0.70) |
| all 115 | True pairs, merged or queued | 6 | 9/18 (0.29–0.71) | 3/6 (0.19–0.81) | 3/6 (0.19–0.81) |
| all 115 | Other pairs, not merged | 109 | 327/327 (0.99–1.00) | 109/109 (0.97–1.00) | 109/109 (0.97–1.00) |
| seen (30) | True pairs, merged | 6 | 6/18 (0.16–0.56) | 2/6 (0.10–0.70) | 2/6 (0.10–0.70) |
| seen (30) | True pairs, merged or queued | 6 | 9/18 (0.29–0.71) | 3/6 (0.19–0.81) | 3/6 (0.19–0.81) |
| seen (30) | Other pairs, not merged | 24 | 72/72 (0.95–1.00) | 24/24 (0.86–1.00) | 24/24 (0.86–1.00) |
| unseen (85) | True pairs, merged | 0 | n/a | n/a | n/a |
| unseen (85) | True pairs, merged or queued | 0 | n/a | n/a | n/a |
| unseen (85) | Other pairs, not merged | 85 | 255/255 (0.99–1.00) | 85/85 (0.96–1.00) | 85/85 (0.96–1.00) |

Wrong merges per run (D1, strays included): 0, 0, 0. Queue (D4): 8 of 76 reached sessions in each run (5 `link_not_one_to_one`, 3 `place_unchecked`).

## Against the thresholds (proposed 2026-12-04, applied unchanged)

| Run       | Wrong merges = 0 | True pairs merged or queued ≥ 5/6 | Merged |
| --------- | ---------------- | --------------------------------- | ------ |
| chosen-r1 | PASS (0)         | FAIL (3/6)                        | 2/6    |
| chosen-r2 | PASS (0)         | FAIL (3/6)                        | 2/6    |
| chosen-r3 | PASS (0)         | FAIL (3/6)                        | 2/6    |

The three runs decided every pair the same way.

## The true pairs, by cause

| Pair  | Result in all 3 runs | Cause |
| ----- | -------------------- | ----- |
| d-002 | merged by the AI     | SNU Now 178520 links PGM012002409; the AI answered same. |
| d-015 | merged by the AI     | OpenLnL 9/14 talk and the LnL students-only post of the same talk; the AI answered same. |
| d-001 | queued               | SNU Now 178760 links three programmes (PGM012002313, 002416, 002417) and reads three sessions. The link rule holds it as `link_not_one_to_one`, and the AI is not asked. |
| d-017 | missed (no candidate) | The reading. The rules read the OpenLnL 9/16 speech class (PGM012002079). The LnL post's Judgement (PGM012002064) read its five sittings as days with no time of day, and the step never met the pair. Which check kept that Draft from being a candidate was not traced further. |
| d-036 | missed (no candidate) | The reading. The LnL post's Judgement (PGM012002069) read its four dates, 9/17, 10/1, 10/8 and 10/15, as one period from 09-17 19:00 to 10-15 21:00. The OpenLnL 10/8 session the rules read (PGM012002032) is three weeks after that period's start, beyond P05-146's week. |
| d-032 | missed (no candidate) | The reading. The Judgement read the 9/18 corner timetable (PGM012002210) as the week 09-14..09-18 with no time of day, and the week's overview (PGM012002200) as 09-14 09:00 to 09-18 18:00. The corner's own day and hour are not read, and the step never met the pair. Which check kept it from being a candidate was not traced further. |

## Wrong merges

None in any run, on the 85 unseen pairs (85/85, 0.96–1.00) and the 24 seen others alike. 21 AI calls over the three runs. The AI answered `none` for every other pair it was asked about and `chosen` for d-002 and d-015. No call failed.

## Spend and efficiency

USD 0.0073 for the three runs (OpenRouter's listed prices), no Judgement call. Per run: 7 calls for 59 new posts (0.12 per post), 16355 input and 1566 output tokens, USD 0.0024. Latency per call p50 1768 ms and p95 3934 ms (N = 21).

## Files

- `set-d-answers-chosen-r<n>.json`: every call and the model's raw text.
- `set-d-pairs-chosen-r<n>.json`: each pair's result.
- `set-d-passk.md` and `set-d-table.md`: the runner's tables.

The subset rows above are computed from the `set-d-pairs-*.json` files with the calibration sheet's 30 pair ids.
