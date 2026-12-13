# Scorecard: 2026-12-04-7225f748f-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-holdout-small

The run was stopped by its budget: the cases after it did not run.

## Action recall

A turn counts toward the kinds of the action it took when the case accepts it, else of the first action the case accepts; it is recalled when the action it took is accepted and, when it asks, the text holds the case's mentions. Known failures are included.

| Kind | Expected | Recalled | Recall |
| --- | --- | --- | --- |
| TOOL | 4 | 1 | 25.0% |
| ASK | 0 | 0 | — |
| PROPOSE | 0 | 0 | — |
| REFUSE | 0 | 0 | — |
| CHAT | 0 | 0 | — |

## Expected and observed actions

For diagnosis only: the observed action is read without the case, the last sentence asking back by a fixed list of cues (`ASK_CUES` in eval/observed.ts) or the trace calling for a question. NO_TOOL is a reply with no tool and no question, REFUSE and CHAT alike; NONE called tools and took none of the kinds.

| Expected | ERROR | TOOL |
| --- | --- | --- |
| TOOL | 3 | 1 |

## Tools

| Measure | Value |
| --- | --- |
| Tool selection accuracy | 1/4 (25.0%) |
| Argument accuracy | 0/2 (0.0%) |
| Over-calling | 0/4 (0.0%) of turns, 0 calls |
| Under-calling | 3/4 (75.0%) of turns, 5 tools |

## Pass rate per category

Known failures are counted apart and never as regressions. Failure kinds count the scored turns that failed so. The interval is the Wilson 95% interval over the case runs (N), which treats the runs of one case as independent.

| Category | Passed | Known failures passed | STEP_LIMIT | TIMEOUT | ERROR | Pass rate [95% CI] (N) |
| --- | --- | --- | --- | --- | --- | --- |
| i5-holdout | 1/4 (25.0%) | 0/0 | 0 | 0 | 3 | 25.0% [4.6, 69.9] (N = 4) |
| **All** | 1/4 (25.0%) | 0/0 | 0 | 0 | 3 | 25.0% [4.6, 69.9] (N = 4) |

## pass^2

0/2 (0.0%) of the repeated cases passed every run.

Over the 2 cases run at least 2 times, the unbiased estimates are pass@2 50.0% [9.5, 90.5] (N = 2) and pass^2 0.0% [0.0, 65.8] (N = 2), each a Wilson 95% interval over the cases (N).

| Case | Runs passed |
| --- | --- |
| i5h-shuttle-where-now | 0/2 |
| i5h-shuttle-card-stop-301 | 1/2 |

## Steps, latency and cost

| Turns | Average steps | Average latency | Tokens in | Cache read | Cache write | Tokens out | Estimated cost | Latency p50 | Latency p95 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 4 | 1.50 | 11.8 s | 205,112 | 0 | 0 | 276 | USD 1.0325 | 10.8 s | 14.3 s |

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
| caseIds | all |
| budgetUsd | 0.5 |
| world | small |
| suite | i5-holdout |
| commit | 7225f748f |

## Failed cases

### i5h-shuttle-where-now (i5-holdout)

- Turn 1, "셔틀 지금 어디쯤 와?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getShuttle not called; showOnMap not called
  - args: no showOnMap call with {"layer":"shuttle"}
  - mapButtons: shown []
  - text.mentions: missing "정문"; missing "301"
  - Steps:
  1. finish APICallError: HTTP none, 10539 ms

### i5h-shuttle-where-now (i5-holdout, run 2)

- Turn 1, "셔틀 지금 어디쯤 와?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getShuttle not called; showOnMap not called
  - args: no showOnMap call with {"layer":"shuttle"}
  - mapButtons: shown []
  - text.mentions: missing "정문"; missing "301"
  - Steps:
  1. finish APICallError: HTTP none, 10588 ms

### i5h-shuttle-card-stop-301 (i5-holdout)

- Turn 1, "「301동」(정류장)에 대해: 셔틀 지금 여기 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getShuttle not called
  - text.mentions: missing "301"
  - Steps:
  1. finish APICallError: HTTP none, 10627 ms

## Replies to review

Every reply of a case that accepts REFUSE or CHAT, and of the ambiguous-intent category, in full.

None.
