# 146: A session read over a period meets the events of its days

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none.

## What happens now

Candidates start within a day of the session's start. The health-week overview (SNU Now 178085) is read as one session over 11-04 to 11-05 at 00:00, so the programmes at 11:40 and 13:30 on 11-05 are more than a day after it and never meet it (b-100, b-110).

## What changes

|                          | Was               | Now                                                                                                                                                         |
| ------------------------ | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The candidates' window   | The start ± a day | From a day before the start to a day after the end, the end capped a week after the start (`candidateWindow`)                                               |
| Where the end comes from | —                 | The Draft's `endsAt`, or the Judgement's end (a period's last day) for the AI's question, so that the question and its application meet the same candidates |

## Acceptance

- [x] `main-server/test/same-event-hard-negatives.unit.test.ts`: the period's last day is in; a semester apart, a weekly series' next round, the next week, and a period's second week are out.
- [x] Set B: b-100 and b-110 reach the AI, which answers unsure for the overview, and are queued.

## Comments

### Agent usage (2026-12-03)

- Agent time: about 1.5 h for P05-144 to P05-146 together (an estimate), one session (same-event-misses), no subagents.
- Tokens: the app does not report the split for this session. Estimate for the three tickets together: about 8M input, nearly all of it cache reads, about 0.3M cache writes, and about 80,000 output. Model calls for set B: USD 0.317 through OpenRouter (Sonnet's row USD 0.29 of it).

### Agent usage (2026-12-04)

- Agent time: about 1.5 h for the three runs of the chosen method on set B, the course-rule figures and the calibration sheet (2026-12-03), and about 0.5 h for the PR (merging 5.0/Main, checking that the new tests fail on 5.0/Main's code, all checks). Both are estimates. One session (same-event-misses), no subagents.
- Tokens: the app does not report the split for this session. Estimate: about 6M input, nearly all of it cache reads, about 0.2M cache writes, and about 50,000 output. Model calls: USD 0.10 for the three runs through OpenRouter. Set B's total so far is USD 0.42.
