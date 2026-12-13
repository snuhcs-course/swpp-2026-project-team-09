# 144: The AI's same attaches a session whose place named no Place

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none.

## What happens now

ADR 0014 attaches a session whose place failed the checks on the AI's same only when the starts are equal to the minute and one normalised title holds the other. On set B the AI answered same rightly for 8 such sessions those terms held (the health-week posts against their programmes, AI.MED Talks 20th, 연구자 커리어 멘토링 7th).

## What changes

|                                                      | Was                                                                                           | Now                                                                                                                                                                                                                                       |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The AI answers same for a session whose place failed | Attached only at the same minute with one title within the other; else held `place_unchecked` | Attached, reason `same_by_ai_without_place` (rows before keep `same_minute_and_contained_title`)                                                                                                                                          |
| ADR 0014                                             | The narrow terms                                                                              | Amended: the title rule or the AI's answer; the evidence (8 of 8 right, none a hard negative) stated as the limit it is                                                                                                                   |
| Hard negatives set B lacks                           | —                                                                                             | 15 unit cases of what the refusing rules keep apart (lawn programmes at different hours, neighbouring rounds, 대면/비대면, roles) and 4 of what the candidates' window leaves out (the same talk a semester apart, the next weekly round) |

## Acceptance

- [x] `main-server/test/same-event-unplaced.integration.test.ts`: the AI's same attaches at another minute and with titles apart.
- [x] `main-server/test/same-event-hard-negatives.unit.test.ts`.
- [x] Set B: 0 wrong merges on every row (README, "Same-event misses").

## Comments

### Agent usage (2026-12-03)

- Agent time: about 1.5 h for P05-144 to P05-146 together (an estimate), one session (same-event-misses), no subagents.
- Tokens: the app does not report the split for this session. Estimate for the three tickets together: about 8M input, nearly all of it cache reads, about 0.3M cache writes, and about 80,000 output. Model calls for set B: USD 0.317 through OpenRouter (Sonnet's row USD 0.29 of it).

### Review of #1009 (2026-12-04)

With the equal-minute condition gone, an unplaced session attached on the AI's same at another time left the event unflagged. `settleUnpublishedSession` now flags the event when the starts differ, as for a session that may be published (`test/same-event-unplaced.integration.test.ts`, "another minute", which failed before).
