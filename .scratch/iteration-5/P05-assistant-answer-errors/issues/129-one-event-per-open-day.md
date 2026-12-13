# 129: A period becomes one Global Event per day it is held

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: 128 (the answer's period). Release 128 and 129 together.

Native files: none. Releases: the main server only.

## What happens now

A Judgement's session over a period is published as one Global Event from its first to its last day: c-113, a class on Thursdays from 10/8 to 11/19, would be one event of six weeks, and an exhibition closed on Mondays one event through its Mondays. The rules can do the same on SNU Now: a body time line "2026. 11. 5. 10:00 ~ 11. 30. 18:00" is read as one session, and `isReadByRules` had no limit on its length.

## What changes

|                                   | Was                                | Now                                                                                                                                                                                                                                                             |
| --------------------------------- | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A passing session with a `period` | One event over the span            | After the checks, one stored session per day it is held (`period-days.ts`): each day of the span on one of its weekdays and not in `except`, from `hours.start` to `hours.end` that day; `overPeriod: false` on each; each new unless the rules read that start |
| `hasTimeOfDay` of a period        | Passes (unless a placeholder span) | Needs `hours.start`: a period without hours would make days with no time of day, so it stays one Draft (ticket 130 then decides when day-only sittings are published)                                                                                           |
| The rules (`isReadByRules`)       | Any length                         | A session over more than 24 hours is left to the Judgement                                                                                                                                                                                                      |
| Titles                            | —                                  | Each day is a sitting: unnamed days `title (n회차)` counted over the open days only, a named period's days `title · name (n회차)` within the name (`sitting-titles.ts`: a name several sittings share is counted)                                               |
| A failing session over a period   | One Draft                          | One Draft, unchanged, for an Administrator                                                                                                                                                                                                                      |

The decisions page (event-model, as of 21:04 on 2026-12-03) titles the days "(n회차)" and drops "(n일차)"; this ticket follows it.

## How the days are treated (read from the code, not tried in production)

- **Same-event matching:** each day is a session of its own, so `settleJudgedSession` compares each with the events that exist by title and start (`session-comparison.ts`) and attaches, holds or publishes it on its own. Two posts of one exhibition meet day by day.
- **The admin queue:** a day held for an Administrator keeps or gets its own Draft with `heldFor`, one row per day in the Same-event queue, as any session.
- **A later edit at the Source:** a post is stored once by Source and key (`createMany … skipDuplicates`), and no Collection changes a stored event, so a change made at the Source after the first Collection is not read: the days stay as they were first read. This is today's rule for every post.
- **An existing period event:** nothing changes it: no migration, no data rewritten. Before this ticket two paths could publish an event over several days: a Judgement with `overPeriod: true`, and the rules on an SNU Now body line spanning days with a time of day. Production has Judgements switched off; whether the rules published such an SNU Now event there cannot be told from the code. A read-only count would tell: published events with `ends_at - starts_at > interval '24 hours'` and an own session. Not run: production was not touched.

## Measured: set C, development part, rules then the Judgement where they miss, saved `period-and-names` answers (no new call)

| Policy time-and-place, both Sources | ② sittings found | ② title right | ② invented | ② posts all right | ③ published right | ③ found | ③ wrong |
| ----------------------------------- | ---------------- | ------------- | ---------- | ----------------- | ----------------- | ------- | ------- |
| After 128                           | 91/104           | 38/91         | 42         | 22/54             | 38/78             | 38/62   | 40      |
| After 129                           | 91/104           | 38/91         | 6          | 22/54             | 38/42             | 38/62   | 4       |

- c-113's seven Thursdays are now seven events at 19:00–22:00 instead of one six-week event: wrong 40 → 4 (the label doubts c-024, c-068 and two days of c-180), invented 42 → 6.
- The seven are titled "(1회차)" … "(7회차)", which the scorer counts wrong because it still titles a period's days "(n일차)" (set C's scorer, `c-sittings.ts`, since changed to "(n회차)").
- Rules alone: no change (no rules-read span in the development part). The saved answers of the prompt before 128 (`base`) also score as before 129: they give no hours, so their periods stay Drafts as before.

## Acceptance

- [x] `main-server/test/period-days.unit.test.ts`: c-113's seven Thursdays at 19:00–22:00, each within one day; a day left out; every day of a span with no weekday named; a day the rules read is not new; a period without hours stays one Draft failing `hasTimeOfDay`. Failed before the change (one session came back).
- [x] `main-server/test/rule-reading.unit.test.ts`: a session over several days is not read by the rules; within 24 hours it is.
- [x] `main-server/test/sitting-titles.unit.test.ts`: a named period's days "title · name (n회차)"; an unnamed period's days over open days.
- [x] `main-server/test/judgement-period.unit.test.ts`, `judgement-names-and-periods.unit.test.ts`: periods carry their hours; a period with none fails `hasTimeOfDay`.
- [x] `main-server/test/judgement-period.integration.test.ts`: an exhibition 11/5–11/11 closed on Monday is published as six events at 10:00–18:00 titled (1회차)…(6회차); without hours it stays one Draft. Run once with `global-events`, `judgement-sessions`, `judgement-publication`, `same-event-judged`, `judgement-time-reading`, `judgement-campus-and-times`, `source-posts`: 122 passed.
- [x] `main-server/README.md`: the rules' 24 hours, a period's hours, one event per day.

## Comments

### Agent usage (2026-12-03)

- Agent time: tickets 125 to 130 were done together in one session, about 1 h 20 min of agent work in all (20:35–21:55 KST, an estimate that includes waiting on test runs), no subagents. Split evenly, about 13 min a ticket.
- Tokens: the app does not report the input/output split or the cache reads and writes for this session. Estimate for the six together: about 25M input, nearly all cache reads, about 1M cache writes, and about 150,000 output.
- Model calls of the evaluation (ticket 128 only): USD 0.031, Haiku 5.5 through OpenRouter, 42 calls.
