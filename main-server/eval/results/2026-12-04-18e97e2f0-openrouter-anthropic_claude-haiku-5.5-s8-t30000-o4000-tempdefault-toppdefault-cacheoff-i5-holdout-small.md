# Scorecard: 2026-12-04-18e97e2f0-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-holdout-small

## Action recall

A turn counts toward the kinds of the action it took when the case accepts it, else of the first action the case accepts; it is recalled when the action it took is accepted and, when it asks, the text holds the case's mentions. Known failures are included.

| Kind | Expected | Recalled | Recall |
| --- | --- | --- | --- |
| TOOL | 9 | 9 | 100.0% |
| ASK | 0 | 0 | — |
| PROPOSE | 0 | 0 | — |
| REFUSE | 0 | 0 | — |
| CHAT | 0 | 0 | — |

## Expected and observed actions

For diagnosis only: the observed action is read without the case, the last sentence asking back by a fixed list of cues (`ASK_CUES` in eval/observed.ts) or the trace calling for a question. NO_TOOL is a reply with no tool and no question, REFUSE and CHAT alike; NONE called tools and took none of the kinds.

| Expected | TOOL |
| --- | --- |
| TOOL | 9 |

## Tools

| Measure | Value |
| --- | --- |
| Tool selection accuracy | 8/9 (88.9%) |
| Argument accuracy | 3/3 (100.0%) |
| Over-calling | 0/9 (0.0%) of turns, 0 calls |
| Under-calling | 1/9 (11.1%) of turns, 1 tools |

## Pass rate per category

Known failures are counted apart and never as regressions. Failure kinds count the scored turns that failed so. The interval is the Wilson 95% interval over the case runs (N), which treats the runs of one case as independent.

| Category | Passed | Known failures passed | STEP_LIMIT | TIMEOUT | ERROR | Pass rate [95% CI] (N) |
| --- | --- | --- | --- | --- | --- | --- |
| i5-holdout | 8/9 (88.9%) | 0/0 | 0 | 0 | 0 | 88.9% [56.5, 98.0] (N = 9) |
| **All** | 8/9 (88.9%) | 0/0 | 0 | 0 | 0 | 88.9% [56.5, 98.0] (N = 9) |

## pass^3

2/3 (66.7%) of the repeated cases passed every run.

Over the 3 cases run at least 3 times, the unbiased estimates are pass@3 100.0% [43.9, 100.0] (N = 3) and pass^3 66.7% [20.8, 93.9] (N = 3), each a Wilson 95% interval over the cases (N).

| Case | Runs passed |
| --- | --- |
| i5h-shuttle-where-now | 3/3 |
| i5h-shuttle-card-stop-301 | 3/3 |
| i5h-shuttle-and-lunch-menu | 2/3 |

## Steps, latency and cost, of the case runs kept (the JSON totals also count the attempts run again)

| Turns | Average steps | Average latency | Tokens in | Cache read | Cache write | Tokens out | Estimated cost | Latency p50 | Latency p95 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 9 | 3.00 | 4.2 s | 1,848,552 | 0 | 0 | 3,073 | USD 0.1864 | 4.1 s | 5.6 s |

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
| budgetUsd | 0.2 |
| world | small |
| suite | i5-holdout |
| commit | 18e97e2f0 |

## Failed cases

### i5h-shuttle-and-lunch-menu (i5-holdout, run 3)

- Turn 1, "셔틀 위치랑 학생회관식당 오늘 점심 뭐 나오는지 알려줘": took TOOL, accepted TOOL
  - tools.required: findMenu not called
  - Steps:
  1. finish tool-calls, 2174 ms
     - getShuttle `{}` → found: `{"result":"found","collectedAt":"2026-10-21T14:04:45+09:00","vehicles":[{"vehicle":"4522","stop":"정문"},{"vehicle":"4531","stop":"301동"}]}`
     - getMenus `{"date":"2026-10-21","meal":"lunch","restaurant":"학생회관"}` → found: `{"result":"found","date":"2026-10-21","restaurants":[{"name":"학생회관식당","collectedAt":"2026-10-21T07:00:00+09:00","meals":[{"meal":"lunch","lines":["제육볶음 : 6,000원"]}]}]}`
  2. finish tool-calls, 1079 ms
     - showOnMap `{"layer":"shuttle"}` → shown: `{"result":"shown","layer":"shuttle"}`
     - showOnMap `{"layer":"dining"}` → shown: `{"result":"shown","layer":"dining"}`
  3. finish stop, 1280 ms
  - Reply (69 characters):

> 셔틀은 지금 정문에 4522호차, 301동에 4531호차가 있어요.
> 
> 학생회관식당 오늘 점심은 제육볶음(6,000원)이에요.


## Replies to review

Every reply of a case that accepts REFUSE or CHAT, and of the ambiguous-intent category, in full.

None.
