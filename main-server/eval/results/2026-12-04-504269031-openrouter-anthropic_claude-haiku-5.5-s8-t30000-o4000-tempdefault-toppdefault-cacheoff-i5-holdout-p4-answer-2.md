# Scorecard: 2026-12-04-504269031-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-holdout-p4-answer

## Action recall

A turn counts toward the kinds of the action it took when the case accepts it, else of the first action the case accepts; it is recalled when the action it took is accepted and, when it asks, the text holds the case's mentions. Known failures are included.

| Kind | Expected | Recalled | Recall |
| --- | --- | --- | --- |
| TOOL | 15 | 15 | 100.0% |
| ASK | 0 | 0 | — |
| PROPOSE | 0 | 0 | — |
| REFUSE | 0 | 0 | — |
| CHAT | 0 | 0 | — |

## Expected and observed actions

For diagnosis only: the observed action is read without the case, the last sentence asking back by a fixed list of cues (`ASK_CUES` in eval/observed.ts) or the trace calling for a question. NO_TOOL is a reply with no tool and no question, REFUSE and CHAT alike; NONE called tools and took none of the kinds.

| Expected | TOOL | TOOL+ASK |
| --- | --- | --- |
| TOOL | 13 | 2 |

## Tools

| Measure | Value |
| --- | --- |
| Tool selection accuracy | 15/15 (100.0%) |
| Argument accuracy | 12/12 (100.0%) |
| Over-calling | 0/15 (0.0%) of turns, 0 calls |
| Under-calling | 0/15 (0.0%) of turns, 0 tools |

## Pass rate per category

Known failures are counted apart and never as regressions. Failure kinds count the scored turns that failed so. The interval is the Wilson 95% interval over the case runs (N), which treats the runs of one case as independent.

| Category | Passed | Known failures passed | STEP_LIMIT | TIMEOUT | ERROR | Pass rate [95% CI] (N) |
| --- | --- | --- | --- | --- | --- | --- |
| i5-holdout | 3/3 (100.0%) | 0/0 | 0 | 0 | 0 | 100.0% [43.9, 100.0] (N = 3) |
| **All** | 3/3 (100.0%) | 0/0 | 0 | 0 | 0 | 100.0% [43.9, 100.0] (N = 3) |

## pass^3

1/1 (100.0%) of the repeated cases passed every run.

Over the 1 cases run at least 3 times, the unbiased estimates are pass@3 100.0% [20.7, 100.0] (N = 1) and pass^3 100.0% [20.7, 100.0] (N = 1), each a Wilson 95% interval over the cases (N).

| Case | Runs passed |
| --- | --- |
| i5h-schedule-days-then-skip-a-class | 3/3 |

## Steps, latency and cost, of the case runs kept (the JSON totals also count the attempts run again)

| Turns | Average steps | Average latency | Tokens in | Cache read | Cache write | Tokens out | Estimated cost | Latency p50 | Latency p95 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 15 | 2.07 | 5.0 s | 2,153,548 | 0 | 0 | 7,999 | USD 0.2194 | 5.5 s | 7.6 s |

## Settings

| Setting | Value |
| --- | --- |
| provider | openrouter |
| cache | off |
| model | anthropic/claude-haiku-5.5 |
| temperature | default |
| topP | default |
| maxSteps | 8 |
| timeoutMs | 30000 |
| maxOutputTokens | 4000 |
| repeat | default |
| categories | all |
| caseIds | i5h-schedule-days-then-skip-a-class |
| budgetUsd | 0.3 |
| world | p4-answer |
| suite | i5-holdout |
| commit | 504269031 |

## Failed cases

None.

## Replies to review

Every reply of a case that accepts REFUSE or CHAT, and of the ambiguous-intent category, in full.

None.
