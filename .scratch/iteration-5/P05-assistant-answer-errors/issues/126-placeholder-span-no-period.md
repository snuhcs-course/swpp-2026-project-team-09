# 126: A placeholder span from extra.snu is never published as a period

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none. Releases: the main server only.

## What happens now

A Judgement's session read as running over a period (`overPeriod: true`) passes `hasTimeOfDay` whatever its times. extra.snu fills a session's period with 00:00 where it has no time, and often gives one row for a series of sittings. Set C's c-111, "[LnL 학생만 신청가능] 9/16, 9/23, 9/30, 10/14, 10/28 스피치", has one row "[1회차] 기간: 2026.09.16. 00:00 ~ 2026.10.28. 00:00 / 장소: 906동 3층 세미나실"; the Judgement read it as a period and it was published as one six-week event.

## What changes

| A session read over a period whose quoted lines are                                                                                                                   | Was                                          | Now                                                                    |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- | ---------------------------------------------------------------------- |
| 00:00 at both ends, on any line                                                                                                                                       | Passes `hasTimeOfDay`: published as a period | Fails `hasTimeOfDay`: a Draft with what was read, for an Administrator |
| Only extra.snu `[n회차]` rows over several days, and no other line of the body writes a weekday or an hour (the title and the application period's line do not count) | Passes                                       | Fails `hasTimeOfDay`                                                   |
| Such a row, and another line writes "화~일 10:00~18:00" or "매주 수요일"                                                                                              | Passes                                       | Passes, unchanged                                                      |
| A body line "전시 기간: 11월 5일 ~ 11월 30일"                                                                                                                         | Passes                                       | Passes, unchanged                                                      |
| "기간: 2026.11.02. 10:00 ~ 2026.11.30. 18:00"                                                                                                                         | Passes                                       | Passes, unchanged                                                      |

No check is added or renamed, so stored Judgements read as before. A failing `hasTimeOfDay` makes the session neither comparable nor time-read (`session-verdict.ts`), so its Draft keeps its own start and takes the place only. Ticket 127 to 130 give the period its open days; until then such a row waits for an Administrator.

## Measured: set C, development part, rules then the saved Judgement where they miss (`pnpm eval:collection:c-today`, no model call)

| Policy time-and-place | Published right | Found | Wrong | Events found |
| --------------------- | --------------- | ----- | ----- | ------------ |
| Before (after 125)    | 32/37           | 32/62 | 5     | 27/54        |
| After                 | 32/36           | 32/62 | 4     | 26/54        |

c-111 is the one left out. The scorer counts its event as found before, because its first day falls within the published span; the gold has five sittings with no time of day, none publishable under today's policy. The rules-alone run (`SET_C_PART=development pnpm eval:collection:c`) does not change: the rules never publish a session over a day.

## Acceptance

- [x] `main-server/test/judgement-period.unit.test.ts`: 00:00 at both ends fails on an extra.snu row and on a body line; a `[n회차]` row over several days with no weekday or hour elsewhere fails; the same row with "화~일 10:00~18:00" passes; a period at 10:00 and 18:00 passes. The three new failing cases failed before the change.
- [x] `main-server/test/judgement-period.integration.test.ts`: the 00:00 period stays a Draft with `hasTimeOfDay` failing (was: published). Updated by reading, not run.
- [x] `main-server/README.md` says what a placeholder span is.

## Comments

### Agent usage (2026-12-03)

- Agent time: tickets 125 to 130 were done together in one session, about 1 h 20 min of agent work in all (20:35–21:55 KST, an estimate that includes waiting on test runs), no subagents. Split evenly, about 13 min a ticket.
- Tokens: the app does not report the input/output split or the cache reads and writes for this session. Estimate for the six together: about 25M input, nearly all cache reads, about 1M cache writes, and about 150,000 output.
- Model calls of the evaluation (ticket 128 only): USD 0.031, Haiku 5.5 through OpenRouter, 42 calls.
