# 130: A Global Event says whether its time of day is known, and a day alone is published only behind a setting

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: 129. Works with P06-214 (`5.0/P06-214-event-step-time`), whose app reads the same field.

Native files: none. Releases: the main server (with its migration), then the app. `DAY_ONLY_PUBLICATION` stays `off` until the app of P06-214 and this ticket's cards are released.

## What happens now

A sitting whose day is known and not its time is stored at that day's 00:00 in Korea and, were it published, its card would say 00:00. Nothing records that the 00:00 means "no time". The decisions of 2026-12-03 publish such sittings as "시간 미정", once the app lets a 파티 set the time.

## What changes

|                                                                                                    | Was           | Now                                                                                                                                               |
| -------------------------------------------------------------------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `global_events.time_of_day_known`                                                                  | —             | `BOOLEAN NOT NULL DEFAULT true` (migration `20261203130000_global_event_time_of_day_known`, additive; every stored event true)                    |
| A Draft the worker read as a day alone                                                             | 00:00         | 00:00, `timeOfDayKnown: false`                                                                                                                    |
| A Judgement's session at a day alone or at extra.snu's 00:00                                       | —             | Stored and published with `timeOfDayKnown: false`; one with a time `true`; a Draft whose time a Judgement fills takes the Judgement's             |
| An Administrator's edit that sets `startsAt`                                                       | —             | `timeOfDayKnown: true`; an edit without one leaves it                                                                                             |
| `GET /global-events`, the Assistant's event cards, the admin lists and detail                      | —             | `timeOfDayKnown` beside `endsAt`                                                                                                                  |
| `DAY_ONLY_PUBLICATION` (env, `on`/`off`, default `off`, like `AUTOMATIC_PUBLICATION`)              | —             | `on`: `hasTimeOfDay` passes a Judgement's day alone and a period without hours, whose days are then days alone. `off`: both stay Drafts, as today |
| The rules and a day alone                                                                          | Not published | Not published, whatever the setting: the post may give the time elsewhere, which a Judgement reads (see below)                                    |
| The app's 행사 rows, sheet and map cards (`eventHours` in `mobile/src/features/events/adapter.ts`) | 00:00         | "시간 미정" when `timeOfDayKnown` is `false`; an older server's response, without the field, reads as known                                       |
| `mobile/src/api/types.ts`                                                                          | —             | `GlobalEvent.timeOfDayKnown?: boolean`, the same two lines as P06-214's commit d381ac858, so the merge takes one                                  |

Not changed: the same-event step's `ownDraft` (the copy kept for detaching) does not keep the field, so a session detached back to its own Draft is shown with its time of day as known. P06-214's `attendingTimeOf` (`main-server/src/quests/dto/attending-time.ts`, their branch) can pass `timeOfDayKnown` into its `EventTimeDto` once both branches are in.

## Measured: set C, development part, rules then the Judgement where they miss (`period-and-names` answers, no new call)

|                                                         | Policy         | ② start right | ③ published right | ③ found | ③ wrong |
| ------------------------------------------------------- | -------------- | ------------- | ----------------- | ------- | ------- |
| `DAY_ONLY_PUBLICATION=off`                              | time-and-place | 83/91         | 38/42             | 38/62   | 4       |
| `DAY_ONLY_PUBLICATION=off`                              | day-alone      | 83/91         | 38/42             | 38/67   | 4       |
| `on`, the rules also publishing a day alone (first try) | day-alone      | 79/91         | 37/45             | 37/67   | 8       |
| `on`, the Judgement alone publishing a day alone        | day-alone      | 83/91         | 38/42             | 38/67   | 4       |

The first try let the rules publish a day alone; then a post whose day the rules read was never shown to the Judgement, which reads its time elsewhere: found 38 → 37, wrong 4 → 8. So only a Judgement publishes a day alone. In the development part, turning the setting on publishes nothing more.

## Acceptance

- [x] `main-server/test/day-only-sittings.unit.test.ts`: a Judgement's day alone fails `hasTimeOfDay` with the setting off and passes with it on, published with `timeOfDayKnown: false`; a period without hours stays one Draft off and becomes its days alone on; a sitting with a time is `true`; the rules never read a day alone.
- [x] `main-server/test/judgement-draft-values.unit.test.ts`: a Draft read as a day alone takes `timeOfDayKnown: true` when the Judgement fills its time.
- [x] `main-server/test/admin-global-event-edits.integration.test.ts`: an edit with a start makes it known; one without leaves it.
- [x] `main-server/test/global-events.integration.test.ts`: a day without a time from the body is stored `timeOfDayKnown: false`. The exact-shape tests of the lists and details take the field (`global-event-lists.ts`, `admin-global-event*.integration`, `published-global-events`, `same-event-detach`). Run once: 123 + 28 + 11 passed.
- [x] `mobile/__tests__/features/event-time-of-day.unit.test.ts`: "시간 미정" for a day alone, 00:00 when known or left out, "내일 시간 미정" in `eventTime`. Two of the four failed before the change.
- [x] `main-server/README.md`, `.env.example`: the field, the setting.

## Amendment (2026-12-03)

A day alone and a period without hours ARE to be published as "시간 미정" with no Administrator step; only a place that names no Place keeps a sitting unpublished. The setting holds this back only until P06-214's app is released, and turning it on is the target. So, with `DAY_ONLY_PUBLICATION=on`, a day alone the worker read from the post's own time line, within one day and at a Place, is also published by the step as the rules' own session (route `rule`) once no Judgement will settle the post (`settleDaysAlone` in `day-only-sittings.ts`). A post a Judgement read is left to the Judgement, which publishes a day alone too where it finds no time. The rules still do not take such a session before a Judgement (the measurement above).

- [x] `main-server/test/day-only-publication.integration.test.ts`: with the setting on and Judgements off, a day alone from the post's own line is published, route `rule`, `timeOfDayKnown: false` (a Draft before this change); one from the header's date, at no Place, or over several days stays a Draft; with the setting off it stays a Draft. 5 passed.

## Before `DAY_ONLY_PUBLICATION` is turned on (review of PR 1010, 2026-12-04)

The admin site always sends `startsAt`: a day-only Draft's time field is filled as "00:00", and both Save and Publish send it. So "an edit without one leaves it" never happens through the admin site, and any admin save of a published "시간 미정" event would mark its time known at 00:00. Harmless while the setting is off, since no such event is published. Before it is turned on:

- [ ] `global-events.service.ts`: set `timeOfDayKnown: true` only when the sent start differs from the stored one, with a test of an admin save that keeps a "시간 미정" event unknown.
- [ ] The admin site shows when an event's time of day is unknown.

## Comments

### Agent usage (2026-12-03)

- Agent time: tickets 125 to 130 were done together in one session, about 1 h 20 min of agent work in all (20:35–21:55 KST, an estimate that includes waiting on test runs), no subagents. Split evenly, about 13 min a ticket.
- Tokens: the app does not report the input/output split or the cache reads and writes for this session. Estimate for the six together: about 25M input, nearly all cache reads, about 1M cache writes, and about 150,000 output.
- Model calls of the evaluation (ticket 128 only): USD 0.031, Haiku 5.5 through OpenRouter, 42 calls.
