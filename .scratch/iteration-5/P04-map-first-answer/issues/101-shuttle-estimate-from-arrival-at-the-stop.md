# 101: The shuttle estimate counts from when the car reached its stop, and leaves parked cars out

Parent: [P04 spec](../spec.md)
Status: ready-for-agent
Blocked by: none. Related: [98](98-shuttle-estimate-trusts-standing-cars.md), [100](100-shuttle-arrival-at-the-25th-percentile.md).

Native files: none. Releases: the main server and the worker.

## The method

Only the stop each car is at is known, never where it is between stops. The rides are timed from a car's arrival at
one stop to its arrival at the next, so the estimate should count from when the car reached the stop it is at, not
from now. With that:

1. the ride counts from the car's first report at its stop;
2. a car that has stood longer than the stop's usual dwell leaves no earlier than now, so it comes no earlier than now
   - the ride − that dwell;
3. a car standing 10 minutes or more at 정문, 38동 or 신소재공동연구소 is left out as not in service.

It needs state the server does not keep: per car, when it was first reported at its current stop, kept beside the
latest set in Redis by `ShuttleService.storeVehicles`.

## Figures on the development day 2026-11-02 (in-sample)

| Estimate made  | today: ±2 min / early | this method: ±2 min / early |
| -------------- | --------------------: | --------------------------: |
| 10 min ahead   |         41.0% / 10.4% |                60.1% / 6.6% |
| 5 min ahead    |         76.9% / 16.1% |                82.8% / 6.5% |
| 2 min ahead    |         92.4% / 20.3% |                95.3% / 7.8% |
| all leads, MAE |                  86 s |                        77 s |

Usual dwell per stop (median, seconds, stops 0–13): 105, 30, 75, 60, 30, 165, 105, 75, 30, 60, 105, 15, 30, 60.

## Comments

### Built (2026-12-04)

- The rule is in `shuttleTrip` (`src/assistant/lookup/shuttle-trip.ts`), which the server and both scorers in
  `eval/shuttle-arrival/` run. The dwells are `dwells` in `seed/shuttle-timing.json`, derived by `dwellsOf` in
  `scripts/shuttle/timing.ts` with the same rule the comparison used; the parking stops and the 10 minutes are in
  `src/shuttle/shuttle-timing.ts`.
- Each car's first report at its stop is `arrivedAt` in the Redis key `shuttle:vehicles`, beside the latest set, so
  every pod reads the same. The app and the socket server are not sent it.
- After a deploy, a gap of a minute in the reports, a Redis restart or each morning (the key expires outside service
  hours), no car's `arrivedAt` is known until it moves to
  another stop. Until then the car is counted as by ticket 100, and a car parked since before then is kept.
- Measured through the product: on 2026-11-02 and 2026-11-03 its estimates equal the reference rebuild's at every
  sample (`results/methods-2026-11-02-80fb8d527.md`, `results/held-out-2026-11-03-786c62190.md`). On 2026-11-03, 5
  minutes ahead: 85.1% within ±2 minutes (95% CI 82.5–87.7%) and 6.2% early (4.6–8.0%), meeting both thresholds.
  Ticket 100 scored 71.5% and 7.6% on that day first; the cause was found, the method changed, and the same day was
  measured again. Both logged days were used in choosing the method, so this is not a held-out test.

### Agent usage (2026-12-04)

- Agent time: about 30 minutes, an estimate from the gaps under 5 minutes between transcript rows, with opening the
  pull request; long test and lint runs are undercounted by it.
- Tokens, measured before the pull request was opened: input 16,837,751, of which 16,620,368 cache reads, 217,219
  cache writes and 164 uncached; output 68,550. Without cache reads: about 286,000.
