# 101: The shuttle estimate counts from when the car reached its stop, and leaves parked cars out

Parent: [P04 spec](../spec.md)
Status: backlog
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
