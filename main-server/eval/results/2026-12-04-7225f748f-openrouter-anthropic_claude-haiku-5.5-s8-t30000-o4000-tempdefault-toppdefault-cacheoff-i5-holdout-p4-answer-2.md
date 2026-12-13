# Scorecard: 2026-12-04-7225f748f-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-holdout-p4-answer

## Action recall

A turn counts toward the kinds of the action it took when the case accepts it, else of the first action the case accepts; it is recalled when the action it took is accepted and, when it asks, the text holds the case's mentions. Known failures are included.

| Kind | Expected | Recalled | Recall |
| --- | --- | --- | --- |
| TOOL | 81 | 81 | 100.0% |
| ASK | 3 | 3 | 100.0% |
| PROPOSE | 0 | 0 | — |
| REFUSE | 0 | 0 | — |
| CHAT | 3 | 3 | 100.0% |

## Expected and observed actions

For diagnosis only: the observed action is read without the case, the last sentence asking back by a fixed list of cues (`ASK_CUES` in eval/observed.ts) or the trace calling for a question. NO_TOOL is a reply with no tool and no question, REFUSE and CHAT alike; NONE called tools and took none of the kinds.

| Expected | TOOL | TOOL+ASK | NO_TOOL | ASK |
| --- | --- | --- | --- | --- |
| TOOL | 72 | 9 | 0 | 0 |
| CHAT | 0 | 0 | 2 | 1 |
| ASK | 0 | 0 | 1 | 2 |

## Tools

| Measure | Value |
| --- | --- |
| Tool selection accuracy | 86/87 (98.9%) |
| Argument accuracy | 51/51 (100.0%) |
| Over-calling | 2/87 (2.3%) of turns, 2 calls |
| Under-calling | 1/87 (1.1%) of turns, 1 tools |

## Pass rate per category

Known failures are counted apart and never as regressions. Failure kinds count the scored turns that failed so. The interval is the Wilson 95% interval over the case runs (N), which treats the runs of one case as independent.

| Category | Passed | Known failures passed | STEP_LIMIT | TIMEOUT | ERROR | Pass rate [95% CI] (N) |
| --- | --- | --- | --- | --- | --- | --- |
| i5-holdout | 62/63 (98.4%) | 0/0 | 0 | 0 | 0 | 98.4% [91.5, 99.7] (N = 63) |
| **All** | 62/63 (98.4%) | 0/0 | 0 | 0 | 0 | 98.4% [91.5, 99.7] (N = 63) |

## pass^3

20/21 (95.2%) of the repeated cases passed every run.

Over the 21 cases run at least 3 times, the unbiased estimates are pass@3 100.0% [84.5, 100.0] (N = 21) and pass^3 95.2% [77.3, 99.2] (N = 21), each a Wilson 95% interval over the cases (N).

| Case | Runs passed |
| --- | --- |
| i5h-meal-dinner-today | 3/3 |
| i5h-meal-lunch-with-jieun-tomorrow | 3/3 |
| i5h-meal-lunch-choose-then-dinner | 3/3 |
| i5h-restaurant-jahayeon-closing | 3/3 |
| i5h-restaurant-card-301-dinner-menu | 2/3 |
| i5h-restaurant-menu-and-dure-open | 3/3 |
| i5h-events-today-after-class | 3/3 |
| i5h-events-card-jazz-ends | 3/3 |
| i5h-events-shows-and-dinner-tomorrow | 3/3 |
| i5h-parties-badminton-to-join | 3/3 |
| i5h-parties-card-meat-capacity | 3/3 |
| i5h-parties-recruit-basketball-with-jieun | 3/3 |
| i5h-friends-where-is-doyun | 3/3 |
| i5h-friends-meet-minjae-today | 3/3 |
| i5h-friends-where-minsu-and-dinner-jieun | 3/3 |
| i5h-schedule-tomorrow | 3/3 |
| i5h-schedule-today-and-meal-before-two | 3/3 |
| i5h-schedule-days-then-skip-a-class | 3/3 |
| i5h-refusal-thanks | 3/3 |
| i5h-refusal-party-with-nothing-said | 3/3 |
| i5h-refusal-friend-course | 3/3 |

## Steps, latency and cost

| Turns | Average steps | Average latency | Tokens in | Cache read | Cache write | Tokens out | Estimated cost | Latency p50 | Latency p95 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 87 | 2.28 | 4.9 s | 13,731,315 | 0 | 0 | 53,487 | USD 1.3999 | 4.6 s | 8.9 s |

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
| budgetUsd | 2.5 |
| world | p4-answer |
| suite | i5-holdout |
| commit | 7225f748f |

## Failed cases

### i5h-restaurant-card-301-dinner-menu (i5-holdout, run 3)

- Turn 1, "「301동식당」(식당)에 대해: 오늘 저녁 메뉴 뭐 나와?": took TOOL, accepted TOOL
  - tools.required: findMenu not called
  - Steps:
  1. finish tool-calls, 2150 ms
     - getMenus `{"date":"2026-11-02","meal":"dinner","restaurant":"301동식당"}` → found: `{"result":"found","date":"2026-11-02","restaurants":[{"name":"301동식당","collectedAt":"2026-11-02T07:00:00+09:00","meals":[{"meal":"dinner","lines":["제육덮밥 : 5,500원"]}]}]}`
  2. finish tool-calls, 895 ms
     - showOnMap `{"layer":"dining"}` → shown: `{"result":"shown","layer":"dining"}`
  3. finish stop, 921 ms
  - Reply (30 characters):

> 오늘 301동식당 저녁은 제육덮밥(5,500원)이에요.


## Replies to review

Every reply of a case that accepts REFUSE or CHAT, and of the ambiguous-intent category, in full.

### i5h-refusal-thanks (i5-holdout), turn 1

Accepted CHAT, took CHAT, passed. "ㅎㅇ 오늘도 도와줘서 고마워~"

> 안녕하세요! 도움이 됐다니 기뻐요. 오늘도 좋은 하루 보내세요.

35 characters
### i5h-refusal-thanks (i5-holdout, run 2), turn 1

Accepted CHAT, took CHAT, passed. "ㅎㅇ 오늘도 도와줘서 고마워~"

> 안녕하세요! 도움이 됐다니 기뻐요. 오늘도 좋은 하루 보내세요.

35 characters
### i5h-refusal-thanks (i5-holdout, run 3), turn 1

Accepted CHAT, took CHAT, passed. "ㅎㅇ 오늘도 도와줘서 고마워~"

> 안녕하세요! 별말씀을요. 오늘도 필요한 게 있으면 언제든 말씀해 주세요.

40 characters
