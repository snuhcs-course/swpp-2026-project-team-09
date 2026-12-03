# 128: The Judgement's answer gives each session's name and, for a period, its weekdays, hours and days left out

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: 127 (titles). Release together with 129: alone, a weekly class the new answer reads as a period passes the checks and is published as one long event.

Native files: none. Releases: the main server only.

## What happens now

The model answers each session's start, end, place and a flag `overPeriod`. A post whose sessions have names of their own ("1. 토크콘서트", "2. 농문화특강") gets "(n회차)" titles, and a period says nothing of which days it is held: a weekly Thursday class over seven weeks and an exhibition closed on Mondays look the same.

## What changes

|                                          | Was                                                                | Now                                                                                                                                                                                                                                  |
| ---------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| The answer's session                     | `start`, `end`, `place`, `overPeriod`, `lines {start, end, place}` | `start`, `end`, `place`, `name`, `period: {weekdays, hours {start, end}, except} \| null`, `lines {start, end, place, name, period}`                                                                                                 |
| `nameInLines` (new check)                | —                                                                  | A name is in its quoted line, is not the post's title, and is not a round's number alone ("[1회차]", "1회차")                                                                                                                        |
| `periodInLines` (new check)              | —                                                                  | Each weekday given is written on the period's lines ("매주 목요일", "화~일", "(목)", "월·수", "평일", "월요일 휴관" for the rest), each hour, each day left out; `weekdays: null` (every day) fails when a line leaves a weekday out |
| `linesInPost`                            | Start, end, place quoted                                           | Also a name, and a period that states weekdays, hours or days left out                                                                                                                                                               |
| `hasTimeOfDay`, `length`                 | Read `overPeriod`                                                  | Read `period !== null`, the same rules                                                                                                                                                                                               |
| Stored Judgement (`judgements.sessions`) | `overPeriod`                                                       | `name`, `period`, and `overPeriod` = whether it has a period (the admin site shows it as before); a Judgement stored before reads with `name: null`, `period: null`                                                                  |
| The titles (127)                         | —                                                                  | A session with no name on its Source takes the name its Judgement read (`retitleOwnEvents`)                                                                                                                                          |
| The prompt                               | Below, "before"                                                    | Prompt variant `period-and-names`, below                                                                                                                                                                                             |

The admin site is unchanged: it still shows "Over a period". Showing the name and the period there is left for later.

## The prompt's diff (`src/global-events/judgement-model.ts`)

```diff
6a7
>  * 2026-12-03  Opus 5.5   prompted by fyoon46
18c19,21
< const INSTRUCTIONS = `You read one notice from a Korean university's website and report the events it announces. A server checks every value you give against the notice, so report only what the notice writes, and copy it exactly.
---
> // Prompt variant `period-and-names` (P05-128): a name of each session, and for a session over several days its weekdays,
> // hours and days left out, in place of the flag `overPeriod`.
> export const INSTRUCTIONS = `You read one notice from a Korean university's website and report the events it announces. A server checks every value you give against the notice, so report only what the notice writes, and copy it exactly.
27,28c30,32
< - overPeriod: true when the event is open across several days rather than held at one sitting, such as an exhibition.
< - lines: for start, end and place, the lines of the notice each was read from, copied character for character. Quote the whole line, and quote nothing for a null value. The same line may serve several values.
---
> - name: the session's own name when the notice gives each session one, such as a part, a track or a talk's title (토크콘서트, 2부: 발표 실습), exactly as written; otherwise null. The event's title is not a session's name.
> - period: null for a session held within one day. For an event open or held on several days from one statement, such as an exhibition, a fair or a weekly class, give start and end as its first and last day and period as: weekdays, the days of the week it is held as the notice writes them (월, 화, 수, 목, 금, 토, 일), or null when it is held every day of the span; hours, the daily opening and closing time HH:mm, either null when the notice gives none; except, the days the notice says it is not held, YYYY-MM-DD. Report a span only when the notice says on which days of it the event is held or that it is open throughout; a table row that only spans weeks, such as "2026.09.16. 00:00 ~ 2026.10.28. 00:00", gives no period: report the sittings the notice names instead, or none.
> - lines: for start, end, place, name and period, the lines of the notice each was read from, copied character for character. Quote the whole line, and quote nothing for a null value. The same line may serve several values.
```

`eval/collection/c-posters-call.ts` no longer keeps its own copy of the instructions; it imports them.

## Measured: set C, development part, rules then the Judgement where they miss (Haiku 5.5 through OpenRouter, production's path)

`SET_C_ANSWERS=<variant> pnpm eval:collection:c-today`; `SET_C_ASK=1` asked for the answers the variant's file lacked. Answers in `eval/results/collection-c-experiments/period-and-names.json` (42 posts the rules did not read wholly, 0 failed). **Spent: USD 0.031** (median under 5 s a call). Base = the saved answers of the prompt before, under this commit's checks and titles (identical to the scores after 127).

| Policy time-and-place, both Sources | ① posts found | ② sittings found | ② start right | ② place right | ② title right | ② invented | ② posts all right | ③ published right | ③ found | ③ wrong |
| ----------------------------------- | ------------- | ---------------- | ------------- | ------------- | ------------- | ---------- | ----------------- | ----------------- | ------- | ------- |
| base                                | 53/54         | 94/104           | 87/94         | 82/94         | 32/94         | 219        | 19/54             | 32/36             | 32/62   | 4       |
| period-and-names                    | 53/54         | 91/104           | 83/91         | 75/91         | 38/91         | 42         | 22/54             | 38/78             | 38/62   | 40      |

- Found 32 → 38 of 62, titles right 32 → 38, invented sittings 219 → 42: the new answer gives the sittings of extra.snu's named rounds (c-104's "1강 … 4강", c-184's six vocal classes, c-193's three AI classes) and refuses c-111's placeholder by itself.
- Wrong 4 → 40: 36 are the days of c-113, a Thursday class 10/8–11/19 19:00–22:00 that now passes as a period with `weekdays: [목]`. Until ticket 129 a period is published as one event, which the scorer spreads over every day. The other four are the label doubts that were there before (c-024, c-068, two days of c-180). With 129 the class becomes its seven Thursdays.

## Acceptance

- [x] `main-server/test/judgement-names-and-periods.unit.test.ts`: a name quoted, not quoted, the title, a round alone, unquoted; a period whose weekday, hour or day left out its lines do not write; held every day though a line leaves Monday out; `writtenWeekdays` on "매주 목요일", "화~일", "(월요일 휴관)", "월·수", "평일", "(목)", and none for date ranges and "(11월 20일 휴관)". New checks, so the file failed before the change.
- [x] The answer builders of the unit and integration tests take `name`, `period` and the two new line lists. The eight integration files that build answers were run once: 71 passed (the admin API's Judgement still lists only the start, end and place lines).
- [x] `main-server/README.md` says what the model answers and the two checks.

## Second revision (2026-12-03, the user's rulings through the orchestrator)

Measured once, together:

- `announcesEvent` is `isEvent`: the answer's schema, the prompt, the first check's name, `JudgementDto` for the admin site (`admin/src/main-server.ts`), and the Prisma field `Judgement.isEvent`, which stays mapped to the column `announces_event` (no migration). What still holds the old key, and is read without rewriting it: a stored Judgement's `sessions` JSON, whose checks named `announcesEvent` are read as `isEvent` (`storedSessions`); the evaluation's saved answers under `main-server/eval/results/` (`base.json`, `up*.json`, `period-and-names.json`, and the set A/B runs), read through `savedAnswerRead` (`eval/collection/old-answers.ts`), which also gives an answer before this ticket its `name: null` and `period` from `overPeriod`. Set C's and set A/B's gold labels keep their own key; collection-set-2 renames set C's.
- What an event is, in the prompt: "a set time and place on campus that people could go to together". An open recruiting talk, a job fair and a contest's or recruitment's open briefing are events. The contest, the recruitment, interviews, a scholarship, sittings only for those already chosen, and a notice that names no day people gather are not. A span alone, such as "2026.09.16. 00:00 ~ 2026.10.28. 00:00", is not an event.
- The worker sends an extra.snu row at 00:00 at both ends over several days with no time at all; its line stays in the description (`worker-server/test/extra-snu-page-parser.unit.test.ts`, failed before).
- `dateAgrees` reads a quoted time field with the day line above it, as `timesConsistent` does: the second revision quoted only "시간: 오전 11시 50분 발제 시작 / …" for c-091 and c-096 (`approximate-times.unit.test.ts`, failed before).

```diff
20c20,21
< // hours and days left out, in place of the flag `overPeriod`.
---
> // hours and days left out, in place of the flag `overPeriod`; `isEvent` in place of `announcesEvent`, with the user's
> // rulings of 2026-12-03 on what an event is.
23c24
< Decide first whether the notice announces an event people attend at a set time: a talk, a class, a performance, an exhibition. A contest, a call for applicants or members, a scholarship, or a notice with no gathering does not; then set announcesEvent to false and give no sessions.
---
> Decide first whether the notice gives an event: a set time and place on campus that people could go to together. A talk, a class, a performance, an exhibition, an open recruiting talk or a job fair is one, and so is the open briefing of a contest or of a recruitment. The contest itself, the recruitment, interviews, a scholarship, sittings only for those already chosen, and a notice that names no day people gather are not: a notice that gives only a span, such as an application or activity period "2026.09.16. 00:00 ~ 2026.10.28. 00:00", with no day of it on which people meet, is not an event. When it is not, set isEvent to false and give no sessions.
```

Answers in `eval/results/collection-c-experiments/period-and-names-2.json`: 43 calls, 0 failed, **USD 0.029**.

| Policy time-and-place, both Sources, this commit's checks | ① wrongly taken | ① precision | ② start right | ② end right | ② title right | ② invented | ③ published right | ③ found | ③ wrong |
| --------------------------------------------------------- | --------------- | ----------- | ------------- | ----------- | ------------- | ---------- | ----------------- | ------- | ------- |
| First revision's answers                                  | 5               | 49/54       | 82/90         | 78/90       | 59/90         | 11         | 50/54             | 50/62   | 4       |
| Second revision's answers                                 | 1               | 48/49       | 87/89         | 83/89       | 62/89         | 6          | 50/54             | 50/62   | 4       |

## Comments

### Agent usage (2026-12-03)

- Agent time: tickets 125 to 130 were done together in one session, about 1 h 20 min of agent work in all (20:35–21:55 KST, an estimate that includes waiting on test runs), no subagents. Split evenly, about 13 min a ticket.
- Tokens: the app does not report the input/output split or the cache reads and writes for this session. Estimate for the six together: about 25M input, nearly all cache reads, about 1M cache writes, and about 150,000 output.
- Model calls of the evaluation (ticket 128 only): USD 0.031, Haiku 5.5 through OpenRouter, 42 calls.
