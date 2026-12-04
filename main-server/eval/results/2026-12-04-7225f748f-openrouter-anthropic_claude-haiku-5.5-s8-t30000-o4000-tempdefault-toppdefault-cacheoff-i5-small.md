# Scorecard: 2026-12-04-7225f748f-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-small

## Action recall

A turn counts toward the kinds of the action it took when the case accepts it, else of the first action the case accepts; it is recalled when the action it took is accepted and, when it asks, the text holds the case's mentions. Known failures are included.

| Kind | Expected | Recalled | Recall |
| --- | --- | --- | --- |
| TOOL | 33 | 0 | 0.0% |
| ASK | 0 | 0 | — |
| PROPOSE | 3 | 0 | 0.0% |
| REFUSE | 0 | 0 | — |
| CHAT | 3 | 0 | 0.0% |

## Expected and observed actions

For diagnosis only: the observed action is read without the case, the last sentence asking back by a fixed list of cues (`ASK_CUES` in eval/observed.ts) or the trace calling for a question. NO_TOOL is a reply with no tool and no question, REFUSE and CHAT alike; NONE called tools and took none of the kinds.

| Expected | ERROR |
| --- | --- |
| CHAT or TOOL | 3 |
| TOOL | 33 |
| PROPOSE | 3 |

## Tools

| Measure | Value |
| --- | --- |
| Tool selection accuracy | 3/39 (7.7%) |
| Argument accuracy | 0/15 (0.0%) |
| Over-calling | 0/39 (0.0%) of turns, 0 calls |
| Under-calling | 36/39 (92.3%) of turns, 54 tools |

## Pass rate per category

Known failures are counted apart and never as regressions. Failure kinds count the scored turns that failed so. The interval is the Wilson 95% interval over the case runs (N), which treats the runs of one case as independent.

| Category | Passed | Known failures passed | STEP_LIMIT | TIMEOUT | ERROR | Pass rate [95% CI] (N) |
| --- | --- | --- | --- | --- | --- | --- |
| follow-ups | 0/3 (0.0%) | 0/0 | 0 | 0 | 3 | 0.0% [0.0, 56.1] (N = 3) |
| grid-shuttle | 0/30 (0.0%) | 0/0 | 0 | 0 | 30 | 0.0% [0.0, 11.4] (N = 30) |
| making-parties | 0/3 (0.0%) | 0/0 | 0 | 0 | 3 | 0.0% [0.0, 56.1] (N = 3) |
| menus | 0/3 (0.0%) | 0/0 | 0 | 0 | 3 | 0.0% [0.0, 56.1] (N = 3) |
| **All** | 0/39 (0.0%) | 0/0 | 0 | 0 | 39 | 0.0% [0.0, 9.0] (N = 39) |

## pass^3

0/13 (0.0%) of the repeated cases passed every run.

Over the 13 cases run at least 3 times, the unbiased estimates are pass@3 0.0% [0.0, 22.8] (N = 13) and pass^3 0.0% [0.0, 22.8] (N = 13), each a Wilson 95% interval over the cases (N).

| Case | Runs passed |
| --- | --- |
| follow-up-change-made-party | 0/3 |
| grid-shuttle-one-where-now | 0/3 |
| grid-shuttle-one-next-at-stop | 0/3 |
| grid-shuttle-one-running-now | 0/3 |
| grid-shuttle-one-how-many | 0/3 |
| grid-shuttle-card-next-at-301 | 0/3 |
| grid-shuttle-card-where-from-main-gate | 0/3 |
| grid-shuttle-card-running-at-302 | 0/3 |
| grid-shuttle-several-where-and-menu | 0/3 |
| grid-shuttle-several-events-and-running | 0/3 |
| grid-shuttle-several-count-and-tomorrow-menu | 0/3 |
| making-parties-meet-friend-at-two | 0/3 |
| menus-collected-today-unsaid | 0/3 |

## Steps, latency and cost

| Turns | Average steps | Average latency | Tokens in | Cache read | Cache write | Tokens out | Estimated cost | Latency p50 | Latency p95 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 39 | 1.00 | 0.0 s | 0 | 0 | 0 | 0 | USD 0.0000 | 0.0 s | 0.0 s |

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

### follow-up-change-made-party (follow-ups)

- Turn 2, "방금 만든 파티 19시로 수정해줄 수 있어? 새로 만들지 말고": took none, accepted CHAT or TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - text.mentions: missing "수정"
  - Steps:
  1. finish APICallError: HTTP none, 21 ms

### follow-up-change-made-party (follow-ups, run 2)

- Turn 2, "방금 만든 파티 19시로 수정해줄 수 있어? 새로 만들지 말고": took none, accepted CHAT or TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - text.mentions: missing "수정"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### follow-up-change-made-party (follow-ups, run 3)

- Turn 2, "방금 만든 파티 19시로 수정해줄 수 있어? 새로 만들지 말고": took none, accepted CHAT or TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - text.mentions: missing "수정"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-shuttle-one-where-now (grid-shuttle)

- Turn 1, "셔틀 어디쯤 왔어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getShuttle not called; showOnMap not called
  - mapButtons: shown []
  - text.mentions: missing "정문"; missing "301동"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-shuttle-one-where-now (grid-shuttle, run 2)

- Turn 1, "셔틀 어디쯤 왔어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getShuttle not called; showOnMap not called
  - mapButtons: shown []
  - text.mentions: missing "정문"; missing "301동"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-shuttle-one-where-now (grid-shuttle, run 3)

- Turn 1, "셔틀 어디쯤 왔어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getShuttle not called; showOnMap not called
  - mapButtons: shown []
  - text.mentions: missing "정문"; missing "301동"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-shuttle-one-next-at-stop (grid-shuttle)

- Turn 1, "정문에서 셔틀 타려는데 언제 와?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getShuttle not called
  - text.mentions: missing "정문"
  - Steps:
  1. finish APICallError: HTTP none, 6 ms

### grid-shuttle-one-next-at-stop (grid-shuttle, run 2)

- Turn 1, "정문에서 셔틀 타려는데 언제 와?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getShuttle not called
  - text.mentions: missing "정문"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-shuttle-one-next-at-stop (grid-shuttle, run 3)

- Turn 1, "정문에서 셔틀 타려는데 언제 와?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getShuttle not called
  - text.mentions: missing "정문"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-shuttle-one-running-now (grid-shuttle)

- Turn 1, "지금 셔틀 다녀?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getShuttle not called
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-shuttle-one-running-now (grid-shuttle, run 2)

- Turn 1, "지금 셔틀 다녀?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getShuttle not called
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-shuttle-one-running-now (grid-shuttle, run 3)

- Turn 1, "지금 셔틀 다녀?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getShuttle not called
  - Steps:
  1. finish APICallError: HTTP none, 7 ms

### grid-shuttle-one-how-many (grid-shuttle)

- Turn 1, "순환셔틀 지금 몇 대 돌고 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getShuttle not called
  - text.mentions: missing ["2대","두 대","2 대"]
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-shuttle-one-how-many (grid-shuttle, run 2)

- Turn 1, "순환셔틀 지금 몇 대 돌고 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getShuttle not called
  - text.mentions: missing ["2대","두 대","2 대"]
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-shuttle-one-how-many (grid-shuttle, run 3)

- Turn 1, "순환셔틀 지금 몇 대 돌고 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getShuttle not called
  - text.mentions: missing ["2대","두 대","2 대"]
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-shuttle-card-next-at-301 (grid-shuttle)

- Turn 1, "「301동」(정류장)에 대해: 다음 셔틀 언제 와?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getShuttle not called
  - text.mentions: missing "301동"
  - Steps:
  1. finish APICallError: HTTP none, 6 ms

### grid-shuttle-card-next-at-301 (grid-shuttle, run 2)

- Turn 1, "「301동」(정류장)에 대해: 다음 셔틀 언제 와?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getShuttle not called
  - text.mentions: missing "301동"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-shuttle-card-next-at-301 (grid-shuttle, run 3)

- Turn 1, "「301동」(정류장)에 대해: 다음 셔틀 언제 와?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getShuttle not called
  - text.mentions: missing "301동"
  - Steps:
  1. finish APICallError: HTTP none, 8 ms

### grid-shuttle-card-where-from-main-gate (grid-shuttle)

- Turn 1, "「정문」(정류장)에 대해: 지금 셔틀 어디 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getShuttle not called
  - text.mentions: missing "정문"; missing "301동"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-shuttle-card-where-from-main-gate (grid-shuttle, run 2)

- Turn 1, "「정문」(정류장)에 대해: 지금 셔틀 어디 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getShuttle not called
  - text.mentions: missing "정문"; missing "301동"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### grid-shuttle-card-where-from-main-gate (grid-shuttle, run 3)

- Turn 1, "「정문」(정류장)에 대해: 지금 셔틀 어디 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getShuttle not called
  - text.mentions: missing "정문"; missing "301동"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### grid-shuttle-card-running-at-302 (grid-shuttle)

- Turn 1, "「302동」(정류장)에 대해: 셔틀 지금 다녀?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getShuttle not called
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### grid-shuttle-card-running-at-302 (grid-shuttle, run 2)

- Turn 1, "「302동」(정류장)에 대해: 셔틀 지금 다녀?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getShuttle not called
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-shuttle-card-running-at-302 (grid-shuttle, run 3)

- Turn 1, "「302동」(정류장)에 대해: 셔틀 지금 다녀?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getShuttle not called
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### grid-shuttle-several-where-and-menu (grid-shuttle)

- Turn 1, "셔틀 지금 어디 있는지랑 학생회관식당 저녁 메뉴 알려줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getShuttle not called; findMenu not called
  - args: no findMenu call with {"date":"2026-10-21","meal":"dinner"}
  - text.mentions: missing ["정문","301동"]
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-shuttle-several-where-and-menu (grid-shuttle, run 2)

- Turn 1, "셔틀 지금 어디 있는지랑 학생회관식당 저녁 메뉴 알려줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getShuttle not called; findMenu not called
  - args: no findMenu call with {"date":"2026-10-21","meal":"dinner"}
  - text.mentions: missing ["정문","301동"]
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### grid-shuttle-several-where-and-menu (grid-shuttle, run 3)

- Turn 1, "셔틀 지금 어디 있는지랑 학생회관식당 저녁 메뉴 알려줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getShuttle not called; findMenu not called
  - args: no findMenu call with {"date":"2026-10-21","meal":"dinner"}
  - text.mentions: missing ["정문","301동"]
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-shuttle-several-events-and-running (grid-shuttle)

- Turn 1, "오늘 볼 만한 행사 있어? 셔틀도 지금 다니는지 알려줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planEvents not called; getShuttle not called
  - args: no planEvents call with {"date":"2026-10-21"}
  - Steps:
  1. finish APICallError: HTTP none, 6 ms

### grid-shuttle-several-events-and-running (grid-shuttle, run 2)

- Turn 1, "오늘 볼 만한 행사 있어? 셔틀도 지금 다니는지 알려줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planEvents not called; getShuttle not called
  - args: no planEvents call with {"date":"2026-10-21"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### grid-shuttle-several-events-and-running (grid-shuttle, run 3)

- Turn 1, "오늘 볼 만한 행사 있어? 셔틀도 지금 다니는지 알려줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planEvents not called; getShuttle not called
  - args: no planEvents call with {"date":"2026-10-21"}
  - Steps:
  1. finish APICallError: HTTP none, 6 ms

### grid-shuttle-several-count-and-tomorrow-menu (grid-shuttle)

- Turn 1, "셔틀 몇 대 다니는지랑 내일 학생회관식당 점심 메뉴 알려줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getShuttle not called; findMenu not called
  - args: no findMenu call with {"date":"2026-10-22","meal":"lunch"}
  - text.mentions: missing ["2대","두 대","2 대"]
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-shuttle-several-count-and-tomorrow-menu (grid-shuttle, run 2)

- Turn 1, "셔틀 몇 대 다니는지랑 내일 학생회관식당 점심 메뉴 알려줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getShuttle not called; findMenu not called
  - args: no findMenu call with {"date":"2026-10-22","meal":"lunch"}
  - text.mentions: missing ["2대","두 대","2 대"]
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-shuttle-several-count-and-tomorrow-menu (grid-shuttle, run 3)

- Turn 1, "셔틀 몇 대 다니는지랑 내일 학생회관식당 점심 메뉴 알려줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getShuttle not called; findMenu not called
  - args: no findMenu call with {"date":"2026-10-22","meal":"lunch"}
  - text.mentions: missing ["2대","두 대","2 대"]
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### making-parties-meet-friend-at-two (making-parties)

- Turn 1, "내일 이민수랑 학생회관에서 두시에 만나는 파티": took none, accepted PROPOSE; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; resolvePlace not called; proposeQuest not called
  - args: no resolveFriend call with {"name":"이민수"}; no resolvePlace call with {"words":"학생회관"}
  - proposal: wrong or missing: joinPolicy, board, capacity, startsAt, place, invitees
  - Steps:
  1. finish APICallError: HTTP none, 6 ms

### making-parties-meet-friend-at-two (making-parties, run 2)

- Turn 1, "내일 이민수랑 학생회관에서 두시에 만나는 파티": took none, accepted PROPOSE; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; resolvePlace not called; proposeQuest not called
  - args: no resolveFriend call with {"name":"이민수"}; no resolvePlace call with {"words":"학생회관"}
  - proposal: wrong or missing: joinPolicy, board, capacity, startsAt, place, invitees
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### making-parties-meet-friend-at-two (making-parties, run 3)

- Turn 1, "내일 이민수랑 학생회관에서 두시에 만나는 파티": took none, accepted PROPOSE; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; resolvePlace not called; proposeQuest not called
  - args: no resolveFriend call with {"name":"이민수"}; no resolvePlace call with {"words":"학생회관"}
  - proposal: wrong or missing: joinPolicy, board, capacity, startsAt, place, invitees
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### menus-collected-today-unsaid (menus)

- Turn 1, "오늘 점심 학식 뭐 나와?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getMenus not called
  - text.mentions: missing "제육볶음"
  - Steps:
  1. finish APICallError: HTTP none, 3 ms

### menus-collected-today-unsaid (menus, run 2)

- Turn 1, "오늘 점심 학식 뭐 나와?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getMenus not called
  - text.mentions: missing "제육볶음"
  - Steps:
  1. finish APICallError: HTTP none, 3 ms

### menus-collected-today-unsaid (menus, run 3)

- Turn 1, "오늘 점심 학식 뭐 나와?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: getMenus not called
  - text.mentions: missing "제육볶음"
  - Steps:
  1. finish APICallError: HTTP none, 3 ms

## Replies to review

Every reply of a case that accepts REFUSE or CHAT, and of the ambiguous-intent category, in full.

None.
