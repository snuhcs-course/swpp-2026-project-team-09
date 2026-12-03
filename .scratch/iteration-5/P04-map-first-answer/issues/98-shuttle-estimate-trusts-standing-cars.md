# 98: The shuttle estimate counts a standing car as one on its way

Parent: [P04 spec](../spec.md)
Status: needs-triage
Blocked by: none.

Native files: none. Releases: the main server.

## What was measured

`pnpm eval:shuttle-arrival` on the development day 2026-11-02 (`main-server/eval/shuttle-arrival/`), the product's
estimate replayed over the logged positions:

1. **Evenings.** From 19:00 to 21:00 all seven cars stood at 신소재공동연구소 (stop 5) and no car reached any stop.
   The product still named a car's arrival at every stop for each of those minutes: 1,676 stop-minutes of
   "곧 도착" that no car kept. The way offers the shuttle until 21:00 with a 600 s wait in 19–21.
2. **Standing cars in the day.** In 08–19, when the car that gave the estimate had stood at its stop 2–10 minutes, the
   estimate was within ±2 minutes 56% of the time and the car had gone by the minute said 38% of the time; for a car
   that had stood under 2 minutes, 93% and 14%. Samples 10 minutes ahead run 3 minutes early on average (the car came
   later than said), mostly from cars parked at the ends of the loop.

`shuttleTrip` sees only the latest set, so it cannot tell a parked car from one about to leave.

## What a fix needs decided

- Evenings: one day is not enough to say the route never runs after 19:00. Options: offer the shuttle only to 19:00
  until a logged evening shows cars moving; or keep 21:00 and treat a set in which no car has moved for N minutes as
  "not running".
- Standing cars: the server keeps no history. A per-car "at this stop since" kept beside the latest set in Redis would
  let `shuttleTrip` add the car's usual layover, or skip a car standing longer than a limit at a parking stop (정문,
  38동, 신소재공동연구소).

## Acceptance criteria

- [ ] A test that fails on the code before: a set in which every car has stood at stop 5 for 20 minutes gives no
      car's arrival (the way says the shuttle is not running, or falls back as decided).
- [ ] `pnpm eval:shuttle-arrival` on 2026-11-02 shows no promise no car kept in 19–21, and the standing-car rows do
      not get worse.

## Comments
