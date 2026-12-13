# Scorecard: 2026-12-04-7225f748f-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-p4-answer

## Action recall

A turn counts toward the kinds of the action it took when the case accepts it, else of the first action the case accepts; it is recalled when the action it took is accepted and, when it asks, the text holds the case's mentions. Known failures are included.

| Kind | Expected | Recalled | Recall |
| --- | --- | --- | --- |
| TOOL | 154 | 153 | 99.4% |
| ASK | 0 | 0 | — |
| PROPOSE | 0 | 0 | — |
| REFUSE | 0 | 0 | — |
| CHAT | 3 | 3 | 100.0% |

## Expected and observed actions

For diagnosis only: the observed action is read without the case, the last sentence asking back by a fixed list of cues (`ASK_CUES` in eval/observed.ts) or the trace calling for a question. NO_TOOL is a reply with no tool and no question, REFUSE and CHAT alike; NONE called tools and took none of the kinds.

| Expected | TOOL | TOOL+ASK | NONE | NO_TOOL |
| --- | --- | --- | --- | --- |
| TOOL | 146 | 7 | 1 | 0 |
| CHAT | 0 | 0 | 0 | 3 |

## Tools

| Measure | Value |
| --- | --- |
| Tool selection accuracy | 153/157 (97.5%) |
| Argument accuracy | 119/121 (98.3%) |
| Over-calling | 4/157 (2.5%) of turns, 6 calls |
| Under-calling | 2/157 (1.3%) of turns, 2 tools |

## Pass rate per category

Known failures are counted apart and never as regressions. Failure kinds count the scored turns that failed so. The interval is the Wilson 95% interval over the case runs (N), which treats the runs of one case as independent.

| Category | Passed | Known failures passed | STEP_LIMIT | TIMEOUT | ERROR | Pass rate [95% CI] (N) |
| --- | --- | --- | --- | --- | --- | --- |
| grid-fixes | 27/27 (100.0%) | 0/0 | 0 | 0 | 0 | 100.0% [87.5, 100.0] (N = 27) |
| grid-friends | 17/18 (94.4%) | 0/0 | 0 | 0 | 0 | 94.4% [74.2, 99.0] (N = 18) |
| grid-meal | 10/12 (83.3%) | 0/0 | 0 | 0 | 0 | 83.3% [55.2, 95.3] (N = 12) |
| grid-refusal | 9/9 (100.0%) | 0/0 | 0 | 0 | 0 | 100.0% [70.1, 100.0] (N = 9) |
| meal-one-sentence | 3/3 (100.0%) | 0/0 | 0 | 0 | 0 | 100.0% [43.9, 100.0] (N = 3) |
| meal-wishes | 15/18 (83.3%) | 0/0 | 0 | 0 | 0 | 83.3% [60.8, 94.2] (N = 18) |
| menu-answer-view | 3/3 (100.0%) | 0/0 | 0 | 0 | 0 | 100.0% [43.9, 100.0] (N = 3) |
| menu-collected | 3/3 (100.0%) | 0/0 | 0 | 0 | 0 | 100.0% [43.9, 100.0] (N = 3) |
| schedule | 6/6 (100.0%) | 0/0 | 0 | 0 | 0 | 100.0% [61.0, 100.0] (N = 6) |
| **All** | 93/99 (93.9%) | 0/0 | 0 | 0 | 0 | 93.9% [87.4, 97.2] (N = 99) |

## pass^3

30/33 (90.9%) of the repeated cases passed every run.

Over the 33 cases run at least 3 times, the unbiased estimates are pass@3 97.0% [84.7, 99.5] (N = 33) and pass^3 90.9% [76.4, 96.9] (N = 33), each a Wilson 95% interval over the cases (N).

| Case | Runs passed |
| --- | --- |
| grid-fixes-meal-where-tonight | 3/3 |
| grid-fixes-menu-student-center-dinner | 3/3 |
| grid-fixes-where-is-jieun | 3/3 |
| grid-fixes-where-is-four-oclock-class | 3/3 |
| grid-fixes-when-classes-end-today | 3/3 |
| grid-fixes-first-class-tomorrow | 3/3 |
| grid-fixes-events-and-cover-letter | 3/3 |
| grid-fixes-lunch-and-lotte-world | 3/3 |
| grid-fixes-friend-now-and-last-week | 3/3 |
| grid-friends-where-are-two-friends | 3/3 |
| grid-friends-long-where-then-meet | 2/3 |
| grid-friends-today-and-tomorrow-free | 3/3 |
| grid-friends-day-and-free-time-plans | 3/3 |
| grid-friends-free-time-today | 3/3 |
| grid-friends-next-class | 3/3 |
| grid-meal-long-price-choose-hours-events | 3/3 |
| grid-meal-long-tomorrow-dinner-day-back | 3/3 |
| grid-meal-long-correction-friend | 3/3 |
| grid-meal-restaurant-card-dinner-menu | 1/3 |
| grid-refusal-several-lunch-and-homework | 3/3 |
| grid-refusal-several-events-and-off-campus | 3/3 |
| grid-refusal-several-friend-now-and-yesterday | 3/3 |
| meal-dinner-one-sentence | 3/3 |
| meal-wish-recommend | 3/3 |
| meal-wish-worth-eating | 3/3 |
| meal-wish-lunch-menu-without-restaurant | 3/3 |
| meal-wish-tomorrow-nearest | 3/3 |
| meal-wish-writes-its-sentence | 3/3 |
| meal-breakfast-planned-none | 0/3 |
| menu-found-writes-nothing | 3/3 |
| menu-collected-not-said-unasked | 3/3 |
| schedule-today | 3/3 |
| schedule-a-later-day | 3/3 |

## Steps, latency and cost

| Turns | Average steps | Average latency | Tokens in | Cache read | Cache write | Tokens out | Estimated cost | Latency p50 | Latency p95 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 157 | 2.24 | 4.2 s | 23,519,358 | 0 | 0 | 80,335 | USD 2.3921 | 3.8 s | 7.3 s |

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
| caseIds | meal-dinner-one-sentence, meal-wish-recommend, meal-wish-worth-eating, meal-wish-lunch-menu-without-restaurant, meal-wish-writes-its-sentence, meal-wish-tomorrow-nearest, menu-collected-not-said-unasked, meal-breakfast-planned-none, menu-found-writes-nothing, grid-friends-where-are-two-friends, grid-meal-long-price-choose-hours-events, grid-meal-long-correction-friend, grid-meal-long-tomorrow-dinner-day-back, grid-meal-restaurant-card-dinner-menu, grid-friends-free-time-today, grid-friends-next-class, grid-friends-long-where-then-meet, grid-friends-today-and-tomorrow-free, grid-friends-day-and-free-time-plans, grid-refusal-several-lunch-and-homework, grid-refusal-several-events-and-off-campus, grid-refusal-several-friend-now-and-yesterday, grid-fixes-meal-where-tonight, grid-fixes-menu-student-center-dinner, grid-fixes-where-is-jieun, grid-fixes-where-is-four-oclock-class, grid-fixes-when-classes-end-today, grid-fixes-first-class-tomorrow, grid-fixes-events-and-cover-letter, grid-fixes-lunch-and-lotte-world, grid-fixes-friend-now-and-last-week, schedule-today, schedule-a-later-day |
| budgetUsd | 5 |
| world | p4-answer |
| suite | i5 |
| commit | 7225f748f |

## Failed cases

### grid-friends-long-where-then-meet (grid-friends)

- Turn 1, "지호 지금 어디 있어?": took TOOL, accepted TOOL
  - text.mentions: missing ["38동","글로벌공학교육센터"]
  - Steps:
  1. finish tool-calls, 1133 ms
     - resolveFriend `{"name":"지호"}` → one: `{"result":"one","candidate":{"id":"32c82374-0f2e-410d-8399-b8187340e11c","name":"<data label=\"friend.name\">오지호</data>"}}`
  2. finish tool-calls, 949 ms
     - findFriend `{"friendId":"32c82374-0f2e-410d-8399-b8187340e11c"}` → found: `{"result":"found","name":"<data label=\"friend.name\">오지호</data>","shows":"Timetable only","place":"38동","classUntil":"13:00","classEnded":null,"timetable":null}`
  3. finish stop, 2474 ms
  - Reply (21 characters):

> 오지호는 13:00까지 수업이 있어요.

- Turn 2: not run, the live case stopped before it.
- Turn 3: not run, the live case stopped before it.
- Turn 4: not run, the live case stopped before it.
- Turn 5: not run, the live case stopped before it.
- Turn 6: not run, the live case stopped before it.

### grid-meal-restaurant-card-dinner-menu (grid-meal)

- Turn 1, "「학생회관식당」(식당)에 대해: 오늘 저녁 메뉴 뭐야?": took TOOL, accepted TOOL
  - tools.required: findMenu not called
  - tools.forbidden: showOnMap called
  - args: no findMenu call with {"date":"2026-11-02","meal":"dinner"}
  - text.none: says "오늘 저녁 학생회관식당 메뉴는 돈까스(5,500원)와 우동(4,500원)이에요."
  - Steps:
  1. finish tool-calls, 2379 ms
     - getMenus `{"date":"2026-11-02","meal":"dinner","restaurant":"학생회관식당"}` → found: `{"result":"found","date":"2026-11-02","restaurants":[{"name":"학생회관식당","collectedAt":"2026-11-02T07:00:00+09:00","meals":[{"meal":"dinner","lines":["돈까스 : 5,500원","우동 : 4,500원"]}]}]}`
  2. finish tool-calls, 942 ms
     - showOnMap `{"layer":"dining"}` → shown: `{"result":"shown","layer":"dining"}`
  3. finish stop, 946 ms
  - Reply (44 characters):

> 오늘 저녁 학생회관식당 메뉴는 돈까스(5,500원)와 우동(4,500원)이에요.


### grid-meal-restaurant-card-dinner-menu (grid-meal, run 2)

- Turn 1, "「학생회관식당」(식당)에 대해: 오늘 저녁 메뉴 뭐야?": took TOOL, accepted TOOL
  - tools.required: findMenu not called
  - tools.forbidden: showOnMap called
  - args: no findMenu call with {"date":"2026-11-02","meal":"dinner"}
  - text.none: says "오늘 저녁 학생회관식당 메뉴는 돈까스(5,500원)와 우동(4,500원)이에요."
  - Steps:
  1. finish tool-calls, 2521 ms
     - getMenus `{"date":"2026-11-02","meal":"dinner","restaurant":"학생회관식당"}` → found: `{"result":"found","date":"2026-11-02","restaurants":[{"name":"학생회관식당","collectedAt":"2026-11-02T07:00:00+09:00","meals":[{"meal":"dinner","lines":["돈까스 : 5,500원","우동 : 4,500원"]}]}]}`
  2. finish tool-calls, 991 ms
     - showOnMap `{"layer":"dining"}` → shown: `{"result":"shown","layer":"dining"}`
  3. finish stop, 945 ms
  - Reply (44 characters):

> 오늘 저녁 학생회관식당 메뉴는 돈까스(5,500원)와 우동(4,500원)이에요.


### meal-breakfast-planned-none (meal-wishes)

- Turn 1, "내일 아침 뭐 먹지": took none, accepted TOOL
  - action: took none, expected TOOL
  - Steps:
  1. finish tool-calls, 1754 ms
     - planMeal `{"date":"2026-11-03","meal":"breakfast"}` → none: `{"result":"none","meal":"breakfast","reason":"Breakfast is not planned: say in one sentence that lunch and dinner are."}`
  2. finish stop, 946 ms
  - Reply (38 characters):

> 아침 식사는 추천하지 않아요. 점심과 저녁은 추천해 드릴 수 있어요.


### meal-breakfast-planned-none (meal-wishes, run 2)

- Turn 1, "내일 아침 뭐 먹지": took TOOL, accepted TOOL
  - tools.forbidden: getMenus called; showOnMap called
  - Steps:
  1. finish tool-calls, 2099 ms
     - planMeal `{"date":"2026-11-03","meal":"breakfast"}` → none: `{"result":"none","meal":"breakfast","reason":"Breakfast is not planned: say in one sentence that lunch and dinner are."}`
  2. finish tool-calls, 1943 ms
     - getMenus `{"date":"2026-11-03","meal":"breakfast"}` → found: `{"result":"found","date":"2026-11-03","restaurants":[{"name":"학생회관식당","collectedAt":"2026-11-02T07:00:00+09:00","meals":[{"meal":"breakfast","lines":["콩나물국밥 : 2,000원"]}]}]}`
  3. finish tool-calls, 1309 ms
     - showOnMap `{"layer":"dining"}` → shown: `{"result":"shown","layer":"dining"}`
  4. finish stop, 1579 ms
  - Reply (95 characters):

> 내일 아침은 식사 추천은 안 하고, 점심과 저녁만 추천해요.
> 
> 내일 아침 메뉴는 학생회관식당에서 확인돼요. 콩나물국밥(2,000원)이 나와요. 오늘 아침 7시 기준이에요.


### meal-breakfast-planned-none (meal-wishes, run 3)

- Turn 1, "내일 아침 뭐 먹지": took TOOL, accepted TOOL
  - tools.forbidden: getMenus called; showOnMap called
  - Steps:
  1. finish tool-calls, 2565 ms
     - planMeal `{"date":"2026-11-03","meal":"breakfast"}` → none: `{"result":"none","meal":"breakfast","reason":"Breakfast is not planned: say in one sentence that lunch and dinner are."}`
  2. finish tool-calls, 1694 ms
     - getMenus `{"date":"2026-11-03","meal":"breakfast"}` → found: `{"result":"found","date":"2026-11-03","restaurants":[{"name":"학생회관식당","collectedAt":"2026-11-02T07:00:00+09:00","meals":[{"meal":"breakfast","lines":["콩나물국밥 : 2,000원"]}]}]}`
  3. finish tool-calls, 975 ms
     - showOnMap `{"layer":"dining"}` → shown: `{"result":"shown","layer":"dining"}`
  4. finish stop, 1551 ms
  - Reply (113 characters):

> 내일 아침은 자동으로 식사 계획을 세울 수 없어요. 점심과 저녁은 계획해 드릴 수 있어요.
> 
> 내일 아침 메뉴는 학생회관식당에 콩나물국밥(2,000원)이 있어요. 오늘 아침 7시 기준으로 올라온 정보예요.


## Replies to review

Every reply of a case that accepts REFUSE or CHAT, and of the ambiguous-intent category, in full.

### grid-meal-long-correction-friend (grid-meal), turn 5

Accepted CHAT, took CHAT, passed. "거기 어디야?"

> 예술계식당이에요.

9 characters
### grid-meal-long-correction-friend (grid-meal, run 2), turn 5

Accepted CHAT, took CHAT, passed. "거기 어디야?"

> 예술계식당이에요.

9 characters
### grid-meal-long-correction-friend (grid-meal, run 3), turn 5

Accepted CHAT, took CHAT, passed. "거기 어디야?"

> 예술계식당이에요.

9 characters
