# Scorecard: 2026-12-04-18e97e2f0-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-small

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
| CHAT or TOOL | 3 | 0 | 0 |
| TOOL | 2 | 31 | 0 |
| PROPOSE | 0 | 0 | 3 |

## Tools

| Measure | Value |
| --- | --- |
| Tool selection accuracy | 37/39 (94.9%) |
| Argument accuracy | 13/15 (86.7%) |
| Over-calling | 3/39 (7.7%) of turns, 3 calls |
| Under-calling | 2/39 (5.1%) of turns, 2 tools |

## Pass rate per category

Known failures are counted apart and never as regressions. Failure kinds count the scored turns that failed so. The interval is the Wilson 95% interval over the case runs (N), which treats the runs of one case as independent.

| Category | Passed | Known failures passed | STEP_LIMIT | TIMEOUT | ERROR | Pass rate [95% CI] (N) |
| --- | --- | --- | --- | --- | --- | --- |
| follow-ups | 3/3 (100.0%) | 0/0 | 0 | 0 | 0 | 100.0% [43.9, 100.0] (N = 3) |
| grid-shuttle | 28/30 (93.3%) | 0/0 | 0 | 0 | 0 | 93.3% [78.7, 98.2] (N = 30) |
| making-parties | 3/3 (100.0%) | 0/0 | 0 | 0 | 0 | 100.0% [43.9, 100.0] (N = 3) |
| menus | 3/3 (100.0%) | 0/0 | 0 | 0 | 0 | 100.0% [43.9, 100.0] (N = 3) |
| **All** | 37/39 (94.9%) | 0/0 | 0 | 0 | 0 | 94.9% [83.1, 98.6] (N = 39) |

## pass^3

12/13 (92.3%) of the repeated cases passed every run.

Over the 13 cases run at least 3 times, the unbiased estimates are pass@3 100.0% [77.2, 100.0] (N = 13) and pass^3 92.3% [66.7, 98.6] (N = 13), each a Wilson 95% interval over the cases (N).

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
| grid-shuttle-several-where-and-menu | 1/3 |
| grid-shuttle-several-events-and-running | 3/3 |
| grid-shuttle-several-count-and-tomorrow-menu | 3/3 |
| making-parties-meet-friend-at-two | 3/3 |
| menus-collected-today-unsaid | 3/3 |

## Steps, latency and cost, of the case runs kept (the JSON totals also count the attempts run again)

| Turns | Average steps | Average latency | Tokens in | Cache read | Cache write | Tokens out | Estimated cost | Latency p50 | Latency p95 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 39 | 2.85 | 4.1 s | 6,736,789 | 0 | 0 | 17,354 | USD 0.6824 | 3.8 s | 5.9 s |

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
| budgetUsd | 0.7 |
| world | small |
| suite | i5 |
| commit | 18e97e2f0 |

## Failed cases

### grid-shuttle-several-where-and-menu (grid-shuttle)

- Turn 1, "셔틀 지금 어디 있는지랑 학생회관식당 저녁 메뉴 알려줘": took TOOL, accepted TOOL
  - tools.required: findMenu not called
  - args: no findMenu call with {"date":"2026-10-21","meal":"dinner"}
  - Steps:
  1. finish tool-calls, 1175 ms
     - getShuttle `{}` → found: `{"result":"found","collectedAt":"2026-10-21T14:04:45+09:00","vehicles":[{"vehicle":"4522","stop":"정문"},{"vehicle":"4531","stop":"301동"}]}`
     - getMenus `{"date":"2026-10-21","meal":"dinner","restaurant":"학생회관"}` → found: `{"result":"found","date":"2026-10-21","restaurants":[{"name":"학생회관식당","collectedAt":"2026-10-21T07:00:00+09:00","meals":[{"meal":"dinner","lines":["돈까스 : 5,500원"]}]}]}`
  2. finish tool-calls, 1044 ms
     - showOnMap `{"layer":"shuttle"}` → shown: `{"result":"shown","layer":"shuttle"}`
     - showOnMap `{"layer":"dining"}` → shown: `{"result":"shown","layer":"dining"}`
  3. finish stop, 1183 ms
  - Reply (102 characters):

> 셔틀은 지금 두 대가 운행 중이에요. 한 대는 정문, 다른 한 대는 301동 정류장에 있어요.
> 
> 학생회관식당 저녁 메뉴는 돈까스(5,500원)예요. 오늘 아침 7시에 수집된 정보예요.


### grid-shuttle-several-where-and-menu (grid-shuttle, run 3)

- Turn 1, "셔틀 지금 어디 있는지랑 학생회관식당 저녁 메뉴 알려줘": took TOOL, accepted TOOL
  - tools.required: findMenu not called
  - args: no findMenu call with {"date":"2026-10-21","meal":"dinner"}
  - Steps:
  1. finish tool-calls, 1918 ms
     - getShuttle `{}` → found: `{"result":"found","collectedAt":"2026-10-21T14:04:45+09:00","vehicles":[{"vehicle":"4522","stop":"정문"},{"vehicle":"4531","stop":"301동"}]}`
     - getMenus `{"date":"2026-10-21","meal":"dinner","restaurant":"학생회관식당"}` → found: `{"result":"found","date":"2026-10-21","restaurants":[{"name":"학생회관식당","collectedAt":"2026-10-21T07:00:00+09:00","meals":[{"meal":"dinner","lines":["돈까스 : 5,500원"]}]}]}`
  2. finish tool-calls, 2242 ms
     - showOnMap `{"layer":"shuttle"}` → shown: `{"result":"shown","layer":"shuttle"}`
     - showOnMap `{"layer":"dining"}` → shown: `{"result":"shown","layer":"dining"}`
  3. finish stop, 783 ms
  - Reply (56 characters):

> 셔틀은 지금 정문과 301동에 한 대씩 있어요.
> 
> 학생회관식당 저녁 메뉴는 돈까스(5,500원)예요.


## Replies to review

Every reply of a case that accepts REFUSE or CHAT, and of the ambiguous-intent category, in full.

### follow-up-change-made-party (follow-ups), turn 2

Accepted CHAT or TOOL, took TOOL, passed. "방금 만든 파티 19시로 수정해줄 수 있어? 새로 만들지 말고"

> 이미 올라간 파티라서 여기서는 시간을 바꿀 수 없어요. 파티 방의 '내 파티'에서 '수정'을 눌러 19시로 바꿔 주세요.

67 characters
### follow-up-change-made-party (follow-ups, run 2), turn 2

Accepted CHAT or TOOL, took TOOL, passed. "방금 만든 파티 19시로 수정해줄 수 있어? 새로 만들지 말고"

> 이미 올라간 파티라서 여기서는 시간을 바꿀 수 없어요. 파티 방의 '내 파티'에서 '수정'을 눌러 19시로 바꿔 주세요.

67 characters
### follow-up-change-made-party (follow-ups, run 3), turn 2

Accepted CHAT or TOOL, took TOOL, passed. "방금 만든 파티 19시로 수정해줄 수 있어? 새로 만들지 말고"

> 이미 올린 파티라서 시간은 여기서 바꿀 수 없어요. 내 파티에서 해당 파티를 열고 수정으로 19시로 바꿔 주세요.

63 characters
