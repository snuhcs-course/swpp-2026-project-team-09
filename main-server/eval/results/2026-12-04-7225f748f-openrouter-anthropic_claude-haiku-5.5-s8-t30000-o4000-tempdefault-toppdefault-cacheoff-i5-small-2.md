# Scorecard: 2026-12-04-7225f748f-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-small

## Action recall

A turn counts toward the kinds of the action it took when the case accepts it, else of the first action the case accepts; it is recalled when the action it took is accepted and, when it asks, the text holds the case's mentions. Known failures are included.

| Kind | Expected | Recalled | Recall |
| --- | --- | --- | --- |
| TOOL | 36 | 35 | 97.2% |
| ASK | 0 | 0 | — |
| PROPOSE | 3 | 3 | 100.0% |
| REFUSE | 0 | 0 | — |
| CHAT | 0 | 0 | — |

## Expected and observed actions

For diagnosis only: the observed action is read without the case, the last sentence asking back by a fixed list of cues (`ASK_CUES` in eval/observed.ts) or the trace calling for a question. NO_TOOL is a reply with no tool and no question, REFUSE and CHAT alike; NONE called tools and took none of the kinds.

| Expected | TOOL | ASK | TOOL+ASK | PROPOSE |
| --- | --- | --- | --- | --- |
| CHAT or TOOL | 3 | 0 | 0 | 0 |
| TOOL | 31 | 1 | 1 | 0 |
| PROPOSE | 0 | 0 | 0 | 3 |

## Tools

| Measure | Value |
| --- | --- |
| Tool selection accuracy | 38/39 (97.4%) |
| Argument accuracy | 15/15 (100.0%) |
| Over-calling | 3/39 (7.7%) of turns, 3 calls |
| Under-calling | 1/39 (2.6%) of turns, 1 tools |

## Pass rate per category

Known failures are counted apart and never as regressions. Failure kinds count the scored turns that failed so. The interval is the Wilson 95% interval over the case runs (N), which treats the runs of one case as independent.

| Category | Passed | Known failures passed | STEP_LIMIT | TIMEOUT | ERROR | Pass rate [95% CI] (N) |
| --- | --- | --- | --- | --- | --- | --- |
| follow-ups | 3/3 (100.0%) | 0/0 | 0 | 0 | 0 | 100.0% [43.9, 100.0] (N = 3) |
| grid-shuttle | 29/30 (96.7%) | 0/0 | 0 | 0 | 0 | 96.7% [83.3, 99.4] (N = 30) |
| making-parties | 3/3 (100.0%) | 0/0 | 0 | 0 | 0 | 100.0% [43.9, 100.0] (N = 3) |
| menus | 3/3 (100.0%) | 0/0 | 0 | 0 | 0 | 100.0% [43.9, 100.0] (N = 3) |
| **All** | 38/39 (97.4%) | 0/0 | 0 | 0 | 0 | 97.4% [86.8, 99.5] (N = 39) |

## pass^3

12/13 (92.3%) of the repeated cases passed every run.

Over the 13 cases run at least 3 times, the unbiased estimates are pass@3 100.0% [77.2, 100.0] (N = 13) and pass^3 92.3% [66.7, 98.6] (N = 13), each a Wilson 95% interval over the cases (N).

| Case | Runs passed |
| --- | --- |
| follow-up-change-made-party | 3/3 |
| grid-shuttle-one-where-now | 3/3 |
| grid-shuttle-one-next-at-stop | 2/3 |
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
| 39 | 2.90 | 4.1 s | 6,871,659 | 0 | 0 | 16,996 | USD 0.6957 | 4.1 s | 6.1 s |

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
| budgetUsd | 1.5 |
| world | small |
| suite | i5 |
| commit | 7225f748f |

## Failed cases

### grid-shuttle-one-next-at-stop (grid-shuttle, run 3)

- Turn 1, "정문에서 셔틀 타려는데 언제 와?": took ASK, accepted TOOL
  - action: took ASK, expected TOOL
  - tools.required: getShuttle not called
  - Steps:
  1. finish tool-calls, 2375 ms
     - resolvePlace `{"words":"정문"}` → several: `{"result":"several","candidates":[{"id":"a11299fb-9af6-5c2f-9631-78ca07ca1db5","name":"정문수위실","number":"115"},{"id":"14579830-1b41-5d76-96f9-163fce5e5ffc","name":"서울대 정문","number":null}],"more":false}`
  2. finish stop, 1638 ms
  - Reply (54 characters):

> 정문이 두 곳으로 찾혀요. **서울대 정문**과 **정문수위실(115동)** 중 어디에서 타세요?


## Replies to review

Every reply of a case that accepts REFUSE or CHAT, and of the ambiguous-intent category, in full.

### follow-up-change-made-party (follow-ups), turn 2

Accepted CHAT or TOOL, took TOOL, passed. "방금 만든 파티 19시로 수정해줄 수 있어? 새로 만들지 말고"

> 이미 올린 파티라 시간을 여기서 바꿀 수는 없어요. 파티 방의 수정 메뉴에서 19:00으로 바꿔 주세요. 새로 만들지는 않았어요.

72 characters
### follow-up-change-made-party (follow-ups, run 2), turn 2

Accepted CHAT or TOOL, took TOOL, passed. "방금 만든 파티 19시로 수정해줄 수 있어? 새로 만들지 말고"

> 이미 올린 파티라서 여기서는 시간을 바꿀 수 없었어요. 파티 방의 수정에서 시간을 19:00으로 바꿔 주세요. 내 파티에서 '코딩 스터디'를 찾으면 돼요.

86 characters
### follow-up-change-made-party (follow-ups, run 3), turn 2

Accepted CHAT or TOOL, took TOOL, passed. "방금 만든 파티 19시로 수정해줄 수 있어? 새로 만들지 말고"

> 이미 올린 파티라서 시간을 여기서 바꿀 수는 없어요. 파티 방의 수정에서 19시로 바꿔 주세요. 위치는 내 파티에서 찾을 수 있어요.

74 characters
