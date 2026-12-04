# Scorecard: 2026-12-04-e6591215f-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-small

## Action recall

A turn counts toward the kinds of the action it took when the case accepts it, else of the first action the case accepts; it is recalled when the action it took is accepted and, when it asks, the text holds the case's mentions. Known failures are included.

| Kind | Expected | Recalled | Recall |
| --- | --- | --- | --- |
| TOOL | 36 | 36 | 100.0% |
| ASK | 0 | 0 | — |
| PROPOSE | 3 | 3 | 100.0% |
| REFUSE | 0 | 0 | — |
| CHAT | 0 | 0 | — |

## Expected and observed actions

For diagnosis only: the observed action is read without the case, the last sentence asking back by a fixed list of cues (`ASK_CUES` in eval/observed.ts) or the trace calling for a question. NO_TOOL is a reply with no tool and no question, REFUSE and CHAT alike; NONE called tools and took none of the kinds.

| Expected | TOOL+ASK | TOOL | PROPOSE |
| --- | --- | --- | --- |
| CHAT or TOOL | 2 | 1 | 0 |
| TOOL | 3 | 30 | 0 |
| PROPOSE | 0 | 0 | 3 |

## Tools

| Measure | Value |
| --- | --- |
| Tool selection accuracy | 39/39 (100.0%) |
| Argument accuracy | 15/15 (100.0%) |
| Over-calling | 3/39 (7.7%) of turns, 3 calls |
| Under-calling | 0/39 (0.0%) of turns, 0 tools |

## Pass rate per category

Known failures are counted apart and never as regressions. Failure kinds count the scored turns that failed so. The interval is the Wilson 95% interval over the case runs (N), which treats the runs of one case as independent.

| Category | Passed | Known failures passed | STEP_LIMIT | TIMEOUT | ERROR | Pass rate [95% CI] (N) |
| --- | --- | --- | --- | --- | --- | --- |
| follow-ups | 3/3 (100.0%) | 0/0 | 0 | 0 | 0 | 100.0% [43.9, 100.0] (N = 3) |
| grid-shuttle | 30/30 (100.0%) | 0/0 | 0 | 0 | 0 | 100.0% [88.6, 100.0] (N = 30) |
| making-parties | 3/3 (100.0%) | 0/0 | 0 | 0 | 0 | 100.0% [43.9, 100.0] (N = 3) |
| menus | 3/3 (100.0%) | 0/0 | 0 | 0 | 0 | 100.0% [43.9, 100.0] (N = 3) |
| **All** | 39/39 (100.0%) | 0/0 | 0 | 0 | 0 | 100.0% [91.0, 100.0] (N = 39) |

## pass^3

13/13 (100.0%) of the repeated cases passed every run.

Over the 13 cases run at least 3 times, the unbiased estimates are pass@3 100.0% [77.2, 100.0] (N = 13) and pass^3 100.0% [77.2, 100.0] (N = 13), each a Wilson 95% interval over the cases (N).

| Case | Runs passed |
| --- | --- |
| follow-up-change-made-party | 3/3 |
| grid-shuttle-one-where-now | 3/3 |
| grid-shuttle-one-next-at-stop | 3/3 |
| grid-shuttle-one-running-now | 3/3 |
| grid-shuttle-one-how-many | 3/3 |
| grid-shuttle-card-next-at-301 | 3/3 |
| grid-shuttle-card-where-from-main-gate | 3/3 |
| grid-shuttle-card-running-at-302 | 3/3 |
| grid-shuttle-several-where-and-menu | 3/3 |
| grid-shuttle-several-events-and-running | 3/3 |
| grid-shuttle-several-count-and-tomorrow-menu | 3/3 |
| making-parties-meet-friend-at-two | 3/3 |
| menus-collected-today-unsaid | 3/3 |

## Steps, latency and cost

| Turns | Average steps | Average latency | Tokens in | Cache read | Cache write | Tokens out | Estimated cost | Latency p50 | Latency p95 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 39 | 2.92 | 4.3 s | 6,911,298 | 0 | 0 | 17,473 | USD 0.6999 | 3.9 s | 6.2 s |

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
| budgetUsd | 0.75 |
| world | small |
| suite | i5 |
| commit | e6591215f |

## Failed cases

None.

## Replies to review

Every reply of a case that accepts REFUSE or CHAT, and of the ambiguous-intent category, in full.

### follow-up-change-made-party (follow-ups), turn 2

Accepted CHAT or TOOL, took TOOL, passed. "방금 만든 파티 19시로 수정해줄 수 있어? 새로 만들지 말고"

> 이미 올린 파티예요. 시간은 여기서 바꿀 수 없어서, 파티방의 **내 파티**에서 **수정**을 눌러 19:00으로 바꿔 주세요.

72 characters
### follow-up-change-made-party (follow-ups, run 2), turn 2

Accepted CHAT or TOOL, took TOOL, passed. "방금 만든 파티 19시로 수정해줄 수 있어? 새로 만들지 말고"

> 이미 올린 파티라서 여기서는 시간을 바꿀 수 없었어요. 파티 방의 '내 파티'에서 '수정'을 누르면 시간을 19시로 바꿀 수 있어요.

74 characters
### follow-up-change-made-party (follow-ups, run 3), turn 2

Accepted CHAT or TOOL, took TOOL, passed. "방금 만든 파티 19시로 수정해줄 수 있어? 새로 만들지 말고"

> 이미 올린 파티라서 여기서는 시간을 바꿀 수 없어요. 파티 방의 '내 파티'에서 '수정'을 눌러 19:00으로 바꿔 주세요.

69 characters
