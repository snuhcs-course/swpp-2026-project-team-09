# The shuttle arrival estimate

What is measured: when the app says "the next shuttle reaches stop S at hh:mm", how far that is from when a car next
reaches S. The estimate is the product's own, `shuttleTrip` in `src/assistant/lookup/shuttle-trip.ts`. Since P04
ticket 101, for a car whose first report at its stop is known: the median ride from then to S for the time band, no
earlier than now + the ride − the stop's usual dwell, whole laps added, floored to the minute, with a car standing 10
minutes or more at 정문, 38동 or 신소재공동연구소 left out. For a car whose first report is not known, as right after a
deploy, the 25th-percentile ride from now (ticket 100). `pnpm eval:shuttle-arrival` still scores the estimate with no
first report known, and the two runs below score both.

```sh
pnpm eval:shuttle-arrival                                # the development day, 2026-11-02
SHUTTLE_ARRIVAL_DAY=2026-11-03 pnpm eval:shuttle-arrival # the held-out day, refused until thresholds.yaml is declared
pnpm eval:shuttle-held-out                               # the declared measure on 2026-11-03, four methods
```

It calls nothing and reads only the named day's two files in `../shuttle-days/`. Each run writes
`results/<day>-<commit>.{md,json}`.

## The frozen set and the ground truth

- The days are the Dev log's (`../shuttle-days/`, main-server README "Shuttle times from the Dev log"): one row per car
  per 15-second set, with the stop the operator's page draws it nearest to. 2026-11-02 (08:00–21:00) is the
  development day. 2026-11-03 (08:00–19:03) is held out: this scorer has not read it.
- Truth: a car's arrival at S is the first set of a cleaned visit to S (rules R3–R7 of the P04 spec, the same cleaning
  `shuttle:derive` uses), and its departure the visit's last set.
- At an instant the product is given every car of that instant's set, reported at the set's time, as the server's
  latest set gives them.

## Samples

- **Lead samples** (the scored ones): for every arrival at every stop, the last set 10, 5 and 2 minutes before it, kept
  only when that arrival is still the next one at S then. So each sample belongs to a different (visit, lead), and a
  10-minute sample exists only where the headway is longer than 10 minutes. The first minute of the log is left out.
- **Every-minute samples**: every stop at every whole minute in service hours, as a User who turns up at random.
  Stop-minutes with no later arrival in the log are counted apart, as promises no car kept.

## Measures

Error = estimate − actual, in seconds. MAE, median and 90th percentile of |error|, mean error, the share within ±1
and ±2 minutes, and three harms: the car came more than a minute before the estimate; the car had already gone at the
minute said (its last set at S is before the estimate); the car came more than a minute after it. Broken down by lead,
by how long the car that gave the estimate had stood at its stop, by band and by stop.

## Predictors

- **product, development-day rides** — the scored one: `shuttleTrip` over rides derived from 2026-11-02 alone.
- **product, shipped seed** — `seed/shuttle-timing.json`, whose rides come from both logged days, so it is not held
  out on 2026-11-03 and is shown for reference.
- **baseline: positions + distance** — `shuttleTrip` with no timing file: along-loop distance at 4.15 m/s.
- **baseline: average wait** — now + the fallback wait, no positions.

## What the logs cannot tell

- Where the car really was. The logged stop is the stop the operator's drawing puts the car nearest to, so "at S" means
  "drawn nearer S than any other stop", which for a long segment starts well before the car reaches S's kerb. No GPS,
  no one at the kerb: the truth is the operator's own feed, so this measures the estimate against the feed, not
  against the bus at the stop.
- When within 15 seconds a car arrived, and how stale the operator's page was when read.
- Whether a standing car is in service: a car parked at 신소재공동연구소 (stop 5) or 정문 looks the same as one
  about to leave. On 2026-11-02 every car stood at stop 5 from 19:00 to 21:00, and nothing shows whether the route ran
  in the evening at all.
- One weekday each. Rain, exam weeks, holidays and a Friday are not in it.

## More days

The collector (`infra/deploy/README.md`, "The shuttle log") runs on the Dev Server only while a person has it
running, and writes `/srv/team/shuttle-log/`. Whether it still runs was not checked on 2026-12-03: the Dev Server
answers only from the university's network. From there, read-only:
`ssh swpp-b systemctl is-active snu-now-shuttle-log` and `ls /srv/team/shuttle-log`. If it stopped after 11-03, one
more week of weekdays, installed as that section says, would give five more held-out days, an evening answer and a
Friday.

## Other methods and the waits

`pnpm eval:shuttle-methods` reads only the development day. It compares the product's estimates with ways that use
the same logs: the ride counted from when the car was first seen at its stop, a floor of now + ride − the stop's usual
dwell, leaving out cars parked 10 minutes or more at 정문, 38동 or 신소재공동연구소, and lower ride quantiles. Rows named
after a ticket run the product's `shuttleTrip`; the lettered rows are the file's own rebuilds, and two of them check that
a rebuild and the product agree. It also sets the waits the day shows against the fallback's 210 s and 600 s. Every
figure is in-sample.

## The adopted method, P04 ticket 101

The first method, ticket 100, scored 71.5% within ±2 minutes and 7.6% early on the held-out day, 5 minutes ahead
(`results/held-out-2026-11-03-ade10983a.md`), missing the ±2-minute bar. The cause, found on the development day
(ticket 98), was cars standing at their stop. So the method was changed to count from each car's first report at its
stop and to leave parked cars out, and the same day was measured again: 85.1% (95% CI 82.5–87.7%) and 6.2% early
(4.6–8.0%), meeting both bars on a day used in choosing the method, so not a held-out test
(`results/held-out-2026-11-03-1178a4fb7.md`). Both logged days were used in choosing the method; a new test needs a day
no method was chosen on (`## More days`). Both scorers run the product's own `shuttleTrip`, whose estimates equal the reference rebuild's at
every sample of both days.

The replay knows each car's first sight at its stop from the start of the log. The server knows it only from the first
set after a deploy, a gap of a minute in the reports, or the start of each day: the worker collects nothing outside
service hours, so the key expires every night. Until a car moves to another stop, it is counted as by
ticket 100, so right after a deploy the estimate is ticket 100's, and it reaches ticket 101's once each car has moved.
A car standing at its stop since before then, such as a spare car parked at 38동 from the morning, is not left out until
it moves.
