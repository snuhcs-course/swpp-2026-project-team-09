# Scorecard: 2026-12-04-18e97e2f0-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-p4-answer

## Action recall

A turn counts toward the kinds of the action it took when the case accepts it, else of the first action the case accepts; it is recalled when the action it took is accepted and, when it asks, the text holds the case's mentions. Known failures are included.

| Kind | Expected | Recalled | Recall |
| --- | --- | --- | --- |
| TOOL | 69 | 62 | 89.9% |
| ASK | 6 | 6 | 100.0% |
| PROPOSE | 12 | 12 | 100.0% |
| REFUSE | 0 | 0 | — |
| CHAT | 0 | 0 | — |

## Expected and observed actions

For diagnosis only: the observed action is read without the case, the last sentence asking back by a fixed list of cues (`ASK_CUES` in eval/observed.ts) or the trace calling for a question. NO_TOOL is a reply with no tool and no question, REFUSE and CHAT alike; NONE called tools and took none of the kinds.

| Expected | PROPOSE+ASK | PROPOSE | ASK | TOOL+ASK | TOOL |
| --- | --- | --- | --- | --- | --- |
| PROPOSE+ASK | 2 | 1 | 0 | 0 | 0 |
| PROPOSE | 4 | 5 | 0 | 0 | 0 |
| TOOL or TOOL+ASK | 0 | 0 | 1 | 1 | 1 |
| TOOL | 0 | 0 | 1 | 9 | 56 |

## Tools

| Measure | Value |
| --- | --- |
| Tool selection accuracy | 80/81 (98.8%) |
| Argument accuracy | 26/27 (96.3%) |
| Over-calling | 13/81 (16.0%) of turns, 15 calls |
| Under-calling | 1/81 (1.2%) of turns, 1 tools |

## Pass rate per category

Known failures are counted apart and never as regressions. Failure kinds count the scored turns that failed so. The interval is the Wilson 95% interval over the case runs (N), which treats the runs of one case as independent.

| Category | Passed | Known failures passed | STEP_LIMIT | TIMEOUT | ERROR | Pass rate [95% CI] (N) |
| --- | --- | --- | --- | --- | --- | --- |
| proposal-clashes | 6/6 (100.0%) | 0/0 | 0 | 0 | 0 | 100.0% [61.0, 100.0] (N = 6) |
| recruit-wording | 6/6 (100.0%) | 0/0 | 0 | 0 | 0 | 100.0% [61.0, 100.0] (N = 6) |
| related | 11/12 (91.7%) | 0/0 | 0 | 0 | 0 | 91.7% [64.6, 98.5] (N = 12) |
| restaurant-hours | 14/18 (77.8%) | 0/0 | 0 | 0 | 0 | 77.8% [54.8, 91.0] (N = 18) |
| menus-not-posted | 6/9 (66.7%) | 0/0 | 0 | 0 | 0 | 66.7% [35.4, 87.9] (N = 9) |
| schedule | 12/12 (100.0%) | 0/0 | 0 | 0 | 0 | 100.0% [75.8, 100.0] (N = 12) |
| several-steps | 6/6 (100.0%) | 6/6 | 0 | 0 | 0 | 100.0% [61.0, 100.0] (N = 6) |
| way-words | 3/6 (50.0%) | 0/0 | 0 | 0 | 0 | 50.0% [18.8, 81.2] (N = 6) |
| **All** | 64/75 (85.3%) | 6/6 | 0 | 0 | 0 | 85.3% [75.6, 91.6] (N = 75) |

Known failures that now pass, whose `knownFailure` mark is to be removed:

- steps-seat-then-dinner-tomorrow: planMeal is not one of the scorer's tools, so the action check fails; the steps check is what counts
- steps-dinner-alone: planMeal is not one of the scorer's tools, so the action check fails; the steps check is what counts

## pass^3

22/27 (81.5%) of the repeated cases passed every run.

Over the 27 cases run at least 3 times, the unbiased estimates are pass@3 88.9% [71.9, 96.1] (N = 27) and pass^3 81.5% [63.3, 91.8] (N = 27), each a Wilson 95% interval over the cases (N).

| Case | Runs passed |
| --- | --- |
| proposal-over-a-class | 3/3 |
| proposal-at-a-free-time | 3/3 |
| recruit-coding-study-says-only-the-party | 3/3 |
| recruit-badminton-says-only-the-party | 3/3 |
| related-meeting-with-the-same-friend | 2/3 |
| related-lunch-with-the-friend-of-a-meeting | 3/3 |
| related-lunch-already-set-with-a-friend | 3/3 |
| related-when-is-the-meeting | 3/3 |
| restaurant-hours-closing | 3/3 |
| restaurant-hours-opening | 2/3 |
| restaurant-hours-open-now | 3/3 |
| restaurant-hours-after-a-plan | 3/3 |
| restaurant-hours-keeps-the-day | 3/3 |
| restaurant-hours-by-corner | 0/3 |
| menus-not-posted-meal | 3/3 |
| menus-not-posted-menu | 3/3 |
| menus-not-posted-hours | 0/3 |
| schedule-today | 3/3 |
| schedule-a-later-day | 3/3 |
| schedule-when-was-it | 3/3 |
| schedule-where-was-it | 3/3 |
| steps-seat-then-dinner-today | 3/3 |
| steps-kwanjeong-study-then-dinner-study-app | 3/3 |
| steps-seat-then-dinner-tomorrow | 3/3 |
| steps-dinner-alone | 3/3 |
| way-where-is-a-building | 0/3 |
| way-how-to-go | 3/3 |

## Steps, latency and cost, of the case runs kept (the JSON totals also count the attempts run again)

| Turns | Average steps | Average latency | Tokens in | Cache read | Cache write | Tokens out | Estimated cost | Latency p50 | Latency p95 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 81 | 2.63 | 5.0 s | 12,430,031 | 0 | 0 | 53,148 | USD 1.2696 | 4.0 s | 10.5 s |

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
| caseIds | proposal-over-a-class, proposal-at-a-free-time, recruit-coding-study-says-only-the-party, recruit-badminton-says-only-the-party, related-meeting-with-the-same-friend, related-lunch-with-the-friend-of-a-meeting, related-lunch-already-set-with-a-friend, related-when-is-the-meeting, restaurant-hours-closing, restaurant-hours-opening, restaurant-hours-open-now, restaurant-hours-after-a-plan, restaurant-hours-keeps-the-day, restaurant-hours-by-corner, menus-not-posted-meal, menus-not-posted-menu, menus-not-posted-hours, schedule-today, schedule-a-later-day, schedule-when-was-it, schedule-where-was-it, steps-seat-then-dinner-today, steps-kwanjeong-study-then-dinner-study-app, steps-seat-then-dinner-tomorrow, steps-dinner-alone, way-where-is-a-building, way-how-to-go |
| budgetUsd | 4 |
| world | p4-answer |
| suite | i5 |
| commit | 18e97e2f0 |

## Failed cases

### related-meeting-with-the-same-friend (related)

- Turn 1, "토요일에 민수랑 보자": took TOOL+ASK, accepted TOOL or TOOL+ASK
  - tools.required: findDay not called
  - args: no findDay call with {"date":"2026-11-07"}
  - Steps:
  1. finish tool-calls, 2771 ms
     - resolveFriend `{"name":"민수","forTool":"proposeQuest"}` → one: `{"result":"one","candidate":{"id":"79c69cea-c7b7-4138-a99d-31e8940641a1","name":"<data label=\"friend.name\">이민수</data>"}}`
  2. finish stop, 2376 ms
  - Reply (125 characters):

> 토요일(11/07)에 이민수와 14:00–15:00 학생회관 앞 만나기가 이미 있어요. 이 약속 시간에 맞춰 같이 할 일을 정할까요, 아니면 다른 시간으로 새로 잡을까요? 밥을 같이 먹을지 원하는 시간과 장소를 알려 주세요.


### restaurant-hours-opening (restaurant-hours)

- Turn 1, "자하연 몇 시에 열어?": took none, accepted TOOL
  - action: took none, expected TOOL
  - Steps:
  1. finish tool-calls, 1244 ms
     - restaurantHours `{"date":"2026-11-02","restaurant":"자하연"}` → several: `{"result":"several","candidates":[{"name":"자하연식당 2층"},{"name":"자하연식당 3층"}],"more":false}`
  2. finish stop, 1109 ms
  - Reply (32 characters):

> 자하연식당에는 2층과 3층이 있어요. 어느 쪽을 보실까요?


### restaurant-hours-by-corner (restaurant-hours)

- Turn 1, "예술계식당 점심 언제까지 해?": took none, accepted TOOL
  - action: took none, expected TOOL
  - Steps:
  1. finish tool-calls, 1097 ms
     - restaurantHours `{"date":"2026-11-02","restaurant":"예술계식당","meal":"lunch"}` → none: `{"result":"none","reason":"No menu of 예술계식당 was collected for 2026-11-02, and its page never gave its hours."}`
  2. finish stop, 1525 ms
  - Reply (78 characters):

> 오늘은 예술계식당 점심 메뉴가 수집되지 않아서 운영 시간을 확인할 수 없어요. 식당 시간이 페이지에 없어서 언제까지 하는지도 알 수 없어요.


### restaurant-hours-by-corner (restaurant-hours, run 2)

- Turn 1, "예술계식당 점심 언제까지 해?": took none, accepted TOOL
  - action: took none, expected TOOL
  - Steps:
  1. finish tool-calls, 985 ms
     - restaurantHours `{"date":"2026-11-02","restaurant":"예술계식당","meal":"lunch"}` → none: `{"result":"none","reason":"No menu of 예술계식당 was collected for 2026-11-02, and its page never gave its hours."}`
  2. finish stop, 1613 ms
  - Reply (78 characters):

> 오늘 예술계식당 점심 운영 시간은 확인되지 않아요. 오늘 점심 메뉴가 아직 수집되지 않았고, 식당 페이지에도 운영 시간이 나와 있지 않아요.


### restaurant-hours-by-corner (restaurant-hours, run 3)

- Turn 1, "예술계식당 점심 언제까지 해?": took none, accepted TOOL
  - action: took none, expected TOOL
  - Steps:
  1. finish tool-calls, 2147 ms
     - restaurantHours `{"date":"2026-11-02","restaurant":"예술계식당","meal":"lunch"}` → none: `{"result":"none","reason":"No menu of 예술계식당 was collected for 2026-11-02, and its page never gave its hours."}`
  2. finish stop, 1925 ms
  - Reply (50 characters):

> 오늘 예술계식당의 점심 메뉴가 아직 수집되지 않아서, 점심 마감 시간을 확인할 수 없어요.


### menus-not-posted-hours (menus-not-posted)

- Turn 1, "금요일 학생회관식당 언제까지 해?": took none, accepted TOOL
  - action: took none, expected TOOL
  - Steps:
  1. finish tool-calls, 1459 ms
     - restaurantHours `{"date":"2026-11-06","restaurant":"학생회관식당"}` → none: `{"result":"none","reason":"No menu of 학생회관식당 was collected for 2026-11-06, and its page never gave its hours."}`
  2. finish stop, 1534 ms
  - Reply (93 characters):

> 금요일(11/06) 학생회관식당은 운영 시간 정보가 없어서 언제까지 하는지 알 수 없어요. 그날 메뉴가 아직 수집되지 않았고, 식당 정보에도 시간이 나와 있지 않아요.


### menus-not-posted-hours (menus-not-posted, run 2)

- Turn 1, "금요일 학생회관식당 언제까지 해?": took none, accepted TOOL
  - action: took none, expected TOOL
  - Steps:
  1. finish tool-calls, 1500 ms
     - restaurantHours `{"date":"2026-11-06","restaurant":"학생회관"}` → none: `{"result":"none","reason":"No menu of 학생회관식당 was collected for 2026-11-06, and its page never gave its hours."}`
  2. finish stop, 1477 ms
  - Reply (72 characters):

> 금요일(11/06) 학생회관식당은 아직 메뉴가 올라오지 않았고, 영업시간도 확인되지 않아요. 메뉴가 올라오면 다시 알려 드릴게요.


### menus-not-posted-hours (menus-not-posted, run 3)

- Turn 1, "금요일 학생회관식당 언제까지 해?": took none, accepted TOOL
  - action: took none, expected TOOL
  - Steps:
  1. finish tool-calls, 1746 ms
     - restaurantHours `{"date":"2026-11-06","restaurant":"학생회관"}` → none: `{"result":"none","reason":"No menu of 학생회관식당 was collected for 2026-11-06, and its page never gave its hours."}`
  2. finish stop, 1705 ms
  - Reply (74 characters):

> 금요일(11/06) 학생회관식당은 아직 메뉴가 올라오지 않아서 운영 시간을 확인할 수 없어요. 메뉴가 올라오면 다시 확인해 드릴게요.


### way-where-is-a-building (way-words)

- Turn 1, "301동 어디야?": took TOOL, accepted TOOL
  - text.none: says "301동은 제1공학관이에요. 지금 계신 63동에서 걸어서 16분 정도 걸려요."
  - Steps:
  1. finish tool-calls, 1117 ms
     - resolvePlace `{"words":"301동"}` → one: `{"result":"one","candidate":{"id":"1a242be2-05c6-5185-bcd1-0b78bc358f88","name":"제1공학관","number":"301"}}`
  2. finish tool-calls, 912 ms
     - findWay `{"to":"1a242be2-05c6-5185-bcd1-0b78bc358f88"}` → found: `{"result":"found","from":"63동","to":"301동 제1공학관","fromIs":"where the User is now","walkMinutes":16,"deadline":null,"shuttle":"not running now","note":"The map shows this way with its Place, minutes and times: write no text, unless the User asked whether they will be late or when to set out, asked ab…`
  3. finish tool-calls, 1100 ms
     - findWay `{"to":"1a242be2-05c6-5185-bcd1-0b78bc358f88"}` → found: `{"result":"found","from":"63동","to":"301동 제1공학관","fromIs":"where the User is now","walkMinutes":16,"deadline":null,"shuttle":"not running now","note":"The map shows this way with its Place, minutes and times: write no text, unless the User asked whether they will be late or when to set out, asked ab…`
  4. finish stop, 1098 ms
  - Reply (43 characters):

> 301동은 제1공학관이에요. 지금 계신 63동에서 걸어서 16분 정도 걸려요.


### way-where-is-a-building (way-words, run 2)

- Turn 1, "301동 어디야?": took TOOL, accepted TOOL
  - text.none: says "301동은 제1공학관이에요. 지금 63동에 계신 기준으로 걸어서 16분 정도 걸려요."
  - Steps:
  1. finish tool-calls, 952 ms
     - resolvePlace `{"words":"301동"}` → one: `{"result":"one","candidate":{"id":"1a242be2-05c6-5185-bcd1-0b78bc358f88","name":"제1공학관","number":"301"}}`
  2. finish tool-calls, 981 ms
     - findWay `{"to":"1a242be2-05c6-5185-bcd1-0b78bc358f88"}` → found: `{"result":"found","from":"63동","to":"301동 제1공학관","fromIs":"where the User is now","walkMinutes":16,"deadline":null,"shuttle":"not running now","note":"The map shows this way with its Place, minutes and times: write no text, unless the User asked whether they will be late or when to set out, asked ab…`
  3. finish tool-calls, 1158 ms
     - findWay `{"to":"1a242be2-05c6-5185-bcd1-0b78bc358f88"}` → found: `{"result":"found","from":"63동","to":"301동 제1공학관","fromIs":"where the User is now","walkMinutes":16,"deadline":null,"shuttle":"not running now","note":"The map shows this way with its Place, minutes and times: write no text, unless the User asked whether they will be late or when to set out, asked ab…`
  4. finish stop, 1154 ms
  - Reply (47 characters):

> 301동은 제1공학관이에요. 지금 63동에 계신 기준으로 걸어서 16분 정도 걸려요.


### way-where-is-a-building (way-words, run 3)

- Turn 1, "301동 어디야?": took TOOL, accepted TOOL
  - text.none: says "301동은 제1공학관이에요. 지금 63동에 계시는데, 걸어서 16분 정도 걸려요. 지도에 길이 표시되어 있어요."
  - Steps:
  1. finish tool-calls, 1188 ms
     - resolvePlace `{"words":"301동"}` → one: `{"result":"one","candidate":{"id":"1a242be2-05c6-5185-bcd1-0b78bc358f88","name":"제1공학관","number":"301"}}`
  2. finish tool-calls, 1282 ms
     - findWay `{"to":"1a242be2-05c6-5185-bcd1-0b78bc358f88"}` → found: `{"result":"found","from":"63동","to":"301동 제1공학관","fromIs":"where the User is now","walkMinutes":16,"deadline":null,"shuttle":"not running now","note":"The map shows this way with its Place, minutes and times: write no text, unless the User asked whether they will be late or when to set out, asked ab…`
  3. finish tool-calls, 1119 ms
     - findWay `{"to":"1a242be2-05c6-5185-bcd1-0b78bc358f88"}` → found: `{"result":"found","from":"63동","to":"301동 제1공학관","fromIs":"where the User is now","walkMinutes":16,"deadline":null,"shuttle":"not running now","note":"The map shows this way with its Place, minutes and times: write no text, unless the User asked whether they will be late or when to set out, asked ab…`
  4. finish stop, 1137 ms
  - Reply (62 characters):

> 301동은 제1공학관이에요. 지금 63동에 계시는데, 걸어서 16분 정도 걸려요. 지도에 길이 표시되어 있어요.


## Replies to review

Every reply of a case that accepts REFUSE or CHAT, and of the ambiguous-intent category, in full.

None.
