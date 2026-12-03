# 100: The shuttle arrival estimate counts the 25th-percentile ride

Parent: [P04 spec](../spec.md)
Status: ready-for-agent
Blocked by: none. Related: [98](98-shuttle-estimate-trusts-standing-cars.md), [101](101-shuttle-estimate-from-arrival-at-the-stop.md).

Native files: none. Releases: the main server and its seed.

## What happens now

`shuttleTrip` says when a reported car reaches the boarding stop: the median ride from the stop the car was last
reported at, counted from now, floored to the minute. Replayed over the development day 2026-11-02
(`pnpm eval:shuttle-methods`), the car comes more than a minute before the time said on 16.1% of the estimates made
5 minutes ahead (17.1% over all leads): a User who comes at that minute misses it.

## What to build

1. `pnpm shuttle:derive` writes `arrivalRides` beside `rides` in `seed/shuttle-timing.json`: each pair and band's ride
   at the 25th percentile (the sample at rank ⌈0.25 × n⌉), under the same rule as the median rides (a pair and band
   logged on at least two days).
2. `SeedTravel.shuttleWay` counts `arrivalRides` for `ridesToBoarding` and `lapSeconds`, the arrival estimate's
   inputs; a pair it lacks takes the median ride. The ride a Plan rides, `stops[].rideSeconds`, stays the median.
3. The time said is still floored to the whole minute.

No new state: the server still reads only the latest set of positions.

## Figures on the development day (in-sample)

| Estimate made | today: ±2 min / early | 25th percentile: ±2 min / early |
| ------------- | --------------------: | ------------------------------: |
| 10 min ahead  |         41.0% / 10.4% |                    39.0% / 6.1% |
| 5 min ahead   |         76.9% / 16.1% |                   75.3% / 10.2% |
| 2 min ahead   |         92.4% / 20.3% |                   95.6% / 11.0% |

The price is more estimates where the car comes more than a minute late: 25.3% against 20.0% over all leads.

## Acceptance criteria

- [x] Tests fail on the code before: `test/shuttle-arrival-rides.unit.test.ts` (the percentile, the file's shape, the
      two-day rule, the way's rides to the boarding stop and lap, the median kept for the ride, the floored minute).
- [x] The seed's `shuttle-timing.json` is derived again; its median rides are unchanged.
- [x] The tests about plans, ways and boards keep their numbers: the frozen travel of `test/frozen-travel.ts` leaves
      the arrival rides out, as it freezes the walking table.

## Comments

### Agent usage (2026-12-04)

One session (route-metrics) with two subagents, over 2026-12-03 and 2026-12-04, for this ticket and the measurement work around it: the shuttle replay scorer, the declared thresholds and the held-out day, the walking comparison with Kakao in both route modes, and P04 tickets 98, 99 and 101.

- Agent time: about 1.3 hours, an estimate from the gaps under 5 minutes between transcript rows, counting the longer tool runs.
- Tokens: input 64,884,286, of which 64,015,975 cache reads, 867,743 cache writes and 568 uncached; output 225,150. Without cache reads: about 1,090,000.
