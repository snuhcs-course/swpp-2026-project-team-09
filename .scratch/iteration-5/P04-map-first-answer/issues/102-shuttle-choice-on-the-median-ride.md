# 102: The choice of the shuttle and the arrival at the destination keep the median ride

Parent: [P04 spec](../spec.md)
Status: ready-for-agent
Blocked by: none. Related: [100](100-shuttle-arrival-at-the-25th-percentile.md).

Native files: none. Releases: the main server.

## What happens now (code merged with ticket 100)

Ticket 100 made `SeedTravel.shuttleWay` give `ridesToBoarding` and `lapSeconds` at the 25th percentile, so that the
time a car is said to reach the boarding stop (`shuttleTrip`'s `comes`) is seldom later than the car. But `comes` also
feeds `trip.arrival = comes + rideMinutes + fromStopMinutes` (`src/assistant/lookup/shuttle-trip.ts`), and
`src/assistant/lookup/way.ts` uses that arrival for `taken` (the shuttle chosen over walking when it arrives at least
`SHUTTLE_ADVANTAGE_SECONDS` sooner) and for `lateMinutes` ("n분 늦어요"). So the arrival at the destination was
counted on a hopeful ride: the shuttle was chosen more often, and lateness shown smaller, than the median ride
supports. The arrival estimate's evaluation scores `comes` only, and `test/frozen-travel.ts` leaves `arrivalRides`
out, so no test saw it.

## What to build

1. `ShuttleWay` keeps `ridesToBoarding` and `lapSeconds` on the median rides, as before ticket 100, and gains
   `arrivalRidesToBoarding` and `arrivalLapSeconds` at the 25th percentile (the median ones where absent).
2. `shuttleTrip` picks the car and says `comes` by the arrival rides; the same car's arrival at the boarding stop by
   the median rides, never before `comes`, gives `arrival`, and so `taken` and `lateMinutes`.
3. The times a User sees add up. When the car is said to come sooner than the median expects it, the minutes
   between are a wait at the stop (`extraWaitMinutes`): the way's basis shows "기다림 약 n분" before the ride, and the
   quest card's basis "기다림 n분" after the shuttle's time, each only when it is at least a minute. The time said
   for the car stays on the 25th percentile, so that the User is at the stop in time.

## Acceptance criteria

- [x] A test fails on the merged code first: `test/shuttle-arrival-rides.unit.test.ts`, "says when the car reaches
      the stop by the arrival ride, and the arrival at the destination by the median" (a car 30 s away by the 25th
      percentile and 200 s by the median: `comes` 10:00, the arrival counted from 10:03).
- [x] A test fails first on the seed example (`test/shuttle-parts-add-up.unit.test.ts`): a car at stop 0 at 10:00,
      boarding at stop 6 in 08-11, is said at 10:08 and expected at 10:09; the basis and the quest card's parts add up
      to the arrival.
- [x] The evaluation's copy of the way (`eval/shuttle-arrival/arrival.ts`) gives both ride sets as the product does;
      the held-out figures of `results/held-out-2026-11-03-ade10983a.md` come out the same (rerun, not kept), since
      only `comes` is scored.
- [x] The unit suite, lint, format and types of `main-server` pass.

## Comments

### Agent usage (2026-12-04)

- Agent time: about 10 minutes, an estimate from the gaps under 5 minutes between transcript rows, with opening the
  pull request and answering its review threads.
- Tokens, measured before the pull request was opened: input 4,110,121, of which 4,085,899 cache reads, 24,186 cache
  writes and 36 uncached; output 13,527. Without cache reads: about 37,700.
