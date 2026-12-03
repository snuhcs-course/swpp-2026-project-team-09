# 99: The shuttle is offered only when it is in service

Parent: [P04 spec](../spec.md)
Status: backlog
Blocked by: none. Related: [98](98-shuttle-estimate-trusts-standing-cars.md).

Native files: none. Releases: the main server and its seed.

## What a User is told today (code of 2026-12-03)

The shuttle way is built in `src/assistant/lookup/way.ts` (`shuttleOf`) for a way that sets out now, and in
`SeedTravel.travel` / `shuttleWay` (`src/travel/travel.ts`) for every Travel Time, a later Plan's included. The only
gate is `serviceBand`: a weekday, 08:00–21:00 in Korea. Nothing knows holidays, 개교기념일, term or vacation.

| Case                                                                                    | Sets out now                                                                                                                                                                                                                                                                       | A Plan at a later time                                                             |
| --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| 1. No car reported (feed empty: service ended, holiday, worker down) on a weekday 08–21 | Shuttle offered with the average wait: "301동 정류장에서 타요 · 기다림 약 4분", basis "오는 셔틀이 안 잡혀 기다림은 이 시간대 평균 4분". `reportedVehicles()` tells "no set in the last minute" (null) from "the operator reports none" ([]), but `WayService` turns both into []. | The feed is never read: the average wait whenever the shuttle is 3 minutes faster. |
| 2. Cars reported, none useful (all parked)                                              | A reported car always "comes": `shuttleTrip` adds whole laps until it does, so it never falls back while any car is reported. On 2026-11-02, 19–21, every car stood at 신소재 and the way still named an arrival (ticket 98).                                                      | As case 1.                                                                         |
| 3. Outside the hours: a weekend, or before 08:00 / from 21:00                           | 'not running': "셔틀은 지금 다니지 않아요 (평일 8–21시)".                                                                                                                                                                                                                          | Walks.                                                                             |
| 3′. A holiday or 개교기념일 on a weekday, or a vacation day after 18:00                 | Offered, as case 1.                                                                                                                                                                                                                                                                | Offered with the average wait.                                                     |

What knows the hours: `serviceBand` (weekday 08–21, coded); the worker's collection cron (weekdays 08:00–20:59:45);
and the operator page's text, collected into `shuttle_routes.service_hours` and only shown, never read by any rule:
"주말,공휴일,개교기념일 미운행 / 학기 8:00~21:00 / 계절학기, 방학 8:00~18:00 / 학기 8:00~19:00 (5~7분), 19:00~21:00
(20분 간격)".

The fallback waits have a source after all: 210 s is half the 7-minute interval and 600 s half the 20-minute one,
the operator's stated intervals. The development day's logs (`eval/shuttle-arrival/results/methods-*.md`) give longer
average waits: 336 / 293 / 355 / 340 s for 08–11 / 11–14 / 14–17 / 17–19, since cars bunch and Σh²/2Σh exceeds half
the mean interval; and no car moved in 19–21. The PM decided on 2026-11-05 (#201) to ship no logged wait until a
third logged day agrees.

## Tests that fail first

`test/shuttle-in-service.unit.test.ts`, kept out of any PR on branch `claude/p04-99-shuttle-in-service-backlog` (3 of 4 fail on the code of 2026-12-03):

- a way that sets out now on a weekday at 10:00 with no car reported walks;
- a later Plan on 2026-12-25 (성탄절, a Friday) walks;
- a later Plan on 2026-10-15 (개교기념일, a Thursday) walks;
- a later Plan on a term weekday at 10:00 still takes the shuttle (passes; guards the fix).

`test/place-card-shuttle.unit.test.ts` "58동 pressed at 10:00, with no shuttle reported" pins today's behaviour and
changes with the fix.

## The smallest fix

1. **Now:** in `shuttleOf`, no reported car → no shuttle. The words the product has, `NOT_RUNNING`, say "(평일
   8–21시)", which is wrong inside those hours; a line such as "지금 다니는 셔틀이 없어요" is missing and needs your
   wording.
2. **Later:** `serviceBand` also reads a seed calendar (`seed/shuttle-calendar.json`): the public holidays and
   개교기념일 of the year, and the term and vacation dates (vacation runs 08–18). The term dates need a person to fill
   them from the academic calendar.
3. **Waits:** per band from the logs only after the decision of 2026-11-05 is revisited; until then 210 / 600 stay,
   now with their stated source. 19–21 needs a logged evening that shows cars moving, or the hours cut to 19:00.

## Decisions needed

- The sentence for "no car in service now".
- Whether to revisit the 2026-11-05 decision on waits with one day, or log more days first.
- 19–21: trust the operator's 20-minute interval, or offer the shuttle only to 19:00 until an evening is logged.

## Comments
