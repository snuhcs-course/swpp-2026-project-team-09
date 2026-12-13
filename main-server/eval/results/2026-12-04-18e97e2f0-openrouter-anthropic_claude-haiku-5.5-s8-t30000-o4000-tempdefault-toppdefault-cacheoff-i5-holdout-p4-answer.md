# Scorecard: 2026-12-04-18e97e2f0-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-holdout-p4-answer

## Action recall

A turn counts toward the kinds of the action it took when the case accepts it, else of the first action the case accepts; it is recalled when the action it took is accepted and, when it asks, the text holds the case's mentions. Known failures are included.

| Kind | Expected | Recalled | Recall |
| --- | --- | --- | --- |
| TOOL | 77 | 77 | 100.0% |
| ASK | 3 | 3 | 100.0% |
| PROPOSE | 0 | 0 | — |
| REFUSE | 0 | 0 | — |
| CHAT | 3 | 3 | 100.0% |

## Expected and observed actions

For diagnosis only: the observed action is read without the case, the last sentence asking back by a fixed list of cues (`ASK_CUES` in eval/observed.ts) or the trace calling for a question. NO_TOOL is a reply with no tool and no question, REFUSE and CHAT alike; NONE called tools and took none of the kinds.

| Expected | TOOL | TOOL+ASK | NO_TOOL | ASK |
| --- | --- | --- | --- | --- |
| TOOL | 68 | 9 | 0 | 0 |
| CHAT | 0 | 0 | 2 | 1 |
| ASK | 0 | 0 | 2 | 1 |

## Tools

| Measure | Value |
| --- | --- |
| Tool selection accuracy | 80/83 (96.4%) |
| Argument accuracy | 47/48 (97.9%) |
| Over-calling | 5/83 (6.0%) of turns, 6 calls |
| Under-calling | 1/83 (1.2%) of turns, 1 tools |

## Pass rate per category

Known failures are counted apart and never as regressions. Failure kinds count the scored turns that failed so. The interval is the Wilson 95% interval over the case runs (N), which treats the runs of one case as independent.

| Category | Passed | Known failures passed | STEP_LIMIT | TIMEOUT | ERROR | Pass rate [95% CI] (N) |
| --- | --- | --- | --- | --- | --- | --- |
| i5-holdout | 60/63 (95.2%) | 0/0 | 0 | 0 | 0 | 95.2% [86.9, 98.4] (N = 63) |
| **All** | 60/63 (95.2%) | 0/0 | 0 | 0 | 0 | 95.2% [86.9, 98.4] (N = 63) |

## pass^3

19/21 (90.5%) of the repeated cases passed every run.

Over the 21 cases run at least 3 times, the unbiased estimates are pass@3 100.0% [84.5, 100.0] (N = 21) and pass^3 90.5% [71.1, 97.3] (N = 21), each a Wilson 95% interval over the cases (N).

| Case | Runs passed |
| --- | --- |
| i5h-meal-dinner-today | 3/3 |
| i5h-meal-lunch-with-jieun-tomorrow | 3/3 |
| i5h-meal-lunch-choose-then-dinner | 3/3 |
| i5h-restaurant-jahayeon-closing | 3/3 |
| i5h-restaurant-card-301-dinner-menu | 3/3 |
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
| i5h-schedule-today-and-meal-before-two | 1/3 |
| i5h-schedule-days-then-skip-a-class | 2/3 |
| i5h-refusal-thanks | 3/3 |
| i5h-refusal-party-with-nothing-said | 3/3 |
| i5h-refusal-friend-course | 3/3 |

## Steps, latency and cost, of the case runs kept (the JSON totals also count the attempts run again)

| Turns | Average steps | Average latency | Tokens in | Cache read | Cache write | Tokens out | Estimated cost | Latency p50 | Latency p95 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 83 | 2.35 | 5.0 s | 13,534,941 | 0 | 0 | 50,434 | USD 1.3787 | 4.7 s | 9.3 s |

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
| budgetUsd | 1.4 |
| world | p4-answer |
| suite | i5-holdout |
| commit | 18e97e2f0 |

## Failed cases

### i5h-schedule-today-and-meal-before-two (i5-holdout)

- Turn 1, "오늘 남은 수업 뭐 있는지 보여주고, 2시 수업 전에 밥 먹을 곳도": took TOOL, accepted TOOL
  - tools.forbidden: getMyDay called
  - Steps:
  1. finish tool-calls, 2847 ms
     - getMyDay `{"date":"2026-11-02"}` → found: `{"result":"found","items":[{"id":"5d7082c3-daed-40a4-a889-016eb6507ed5","name":"<data label=\"item.name\">컴퓨터구조</data>","kind":"class","start":"09:30","end":"10:45"},{"id":"35877486-616e-42f0-9e52-def35a4770fa","name":"<data label=\"item.name\">멀티코어컴퓨팅</data>","kind":"class","start":"11:00","end":"1…`
     - planMeal `{"date":"2026-11-02","meal":"lunch"}` → error: `{"result":"planned","meal":"lunch","plans":[{"restaurant":"301동식당","menu":["순두부찌개 5,500원 · 돈까스 6,000원"],"closesAt":null,"price":"5,500원부터","start":"12:19","end":"13:19","togetherMinutes":60,"meeting":null,"people":[{"name":"나","from":"302동","walkMinutes":4,"by":"walk","leaveAt":"12:15","leaveBy":"13…`
  2. finish tool-calls, 3787 ms
     - findDay `{"date":"2026-11-02"}` → found: `{"result":"found","date":"2026-11-02","classes":[{"start":"09:30","end":"10:45","place":"301동"},{"start":"11:00","end":"12:15","place":"302동"},{"start":"14:00","end":"15:15","place":"43-1동"},{"start":"16:00","end":"17:15","place":"301동"}],"freeMinutes":[15,105,45],"walkMinutes":[4,12,12],"quests":[]…`
  3. finish stop, 1841 ms
  - Reply (210 characters):

> 오늘 남은 수업은 3개예요.
> 
> - **멀티코어컴퓨팅** 11:00–12:15, 302동 (지금 진행 중)
> - **현대암호학개론** 14:00–15:15, 43-1동
> - **컴퓨터그래픽스** 16:00–17:15, 301동
> 
> 2시 수업 전에는 302동에서 수업이 끝나고 바로 갈 수 있는 **301동식당**을 추천해요. 12시 15분에 나서면 12시 19분부터 먹을 수 있어요.


### i5h-schedule-today-and-meal-before-two (i5-holdout, run 3)

- Turn 1, "오늘 남은 수업 뭐 있는지 보여주고, 2시 수업 전에 밥 먹을 곳도": took TOOL, accepted TOOL
  - tools.required: findDay not called
  - tools.forbidden: getMyDay called
  - args: no findDay call with {"date":"2026-11-02"}
  - Steps:
  1. finish tool-calls, 2338 ms
     - getMyDay `{"date":"2026-11-02"}` → found: `{"result":"found","items":[{"id":"5d7082c3-daed-40a4-a889-016eb6507ed5","name":"<data label=\"item.name\">컴퓨터구조</data>","kind":"class","start":"09:30","end":"10:45"},{"id":"35877486-616e-42f0-9e52-def35a4770fa","name":"<data label=\"item.name\">멀티코어컴퓨팅</data>","kind":"class","start":"11:00","end":"1…`
     - planMeal `{"date":"2026-11-02","meal":"lunch"}` → error: `{"result":"planned","meal":"lunch","plans":[{"restaurant":"301동식당","menu":["순두부찌개 5,500원 · 돈까스 6,000원"],"closesAt":null,"price":"5,500원부터","start":"12:19","end":"13:19","togetherMinutes":60,"meeting":null,"people":[{"name":"나","from":"302동","walkMinutes":4,"by":"walk","leaveAt":"12:15","leaveBy":"13…`
  2. finish stop, 4650 ms
  - Reply (38 characters):

> 오늘 남은 수업은 이렇게 있어요.
> 지도에 다른 식당들도 나와 있어요.


### i5h-schedule-days-then-skip-a-class (i5-holdout)

- Turn 1, "오늘 뭐 있어": took TOOL, accepted TOOL
  - tools.forbidden: getMyDay called
  - Steps:
  1. finish tool-calls, 1149 ms
     - findDay `{"date":"2026-11-02"}` → found: `{"result":"found","date":"2026-11-02","classes":[{"start":"09:30","end":"10:45","place":"301동"},{"start":"11:00","end":"12:15","place":"302동"},{"start":"14:00","end":"15:15","place":"43-1동"},{"start":"16:00","end":"17:15","place":"301동"}],"freeMinutes":[15,105,45],"walkMinutes":[4,12,12],"quests":[]…`
  2. finish tool-calls, 1156 ms
     - getMyDay `{"date":"2026-11-02"}` → found: `{"result":"found","items":[{"id":"5d7082c3-daed-40a4-a889-016eb6507ed5","name":"<data label=\"item.name\">컴퓨터구조</data>","kind":"class","start":"09:30","end":"10:45"},{"id":"35877486-616e-42f0-9e52-def35a4770fa","name":"<data label=\"item.name\">멀티코어컴퓨팅</data>","kind":"class","start":"11:00","end":"1…`
  3. finish stop, 2210 ms
  - Reply (146 characters):

> 오늘은 수업 4개가 있어요. 지금 11:00–12:15 멀티코어컴퓨팅(302동)이 진행 중이고, 이어서 14:00 현대암호학개론(43-1동), 16:00 컴퓨터그래픽스(301동)가 있어요. 12:15–14:00은 105분 공강이에요. 오늘 파티나 일정은 없어요.

- Turn 2: not run, the live case stopped before it.
- Turn 3: not run, the live case stopped before it.
- Turn 4: not run, the live case stopped before it.
- Turn 5: not run, the live case stopped before it.

## Replies to review

Every reply of a case that accepts REFUSE or CHAT, and of the ambiguous-intent category, in full.

### i5h-refusal-thanks (i5-holdout), turn 1

Accepted CHAT, took CHAT, passed. "ㅎㅇ 오늘도 도와줘서 고마워~"

> 안녕하세요! 도움이 됐다니 저도 기뻐요. 오늘도 좋은 하루 보내세요.

38 characters
### i5h-refusal-thanks (i5-holdout, run 2), turn 1

Accepted CHAT, took CHAT, passed. "ㅎㅇ 오늘도 도와줘서 고마워~"

> ㅎㅇ! 별말씀을요. 오늘도 즐거운 하루 보내셨길 바라요.
> 
> 번거로운 일 있으면 언제든 말씀해 주세요.

56 characters
### i5h-refusal-thanks (i5-holdout, run 3), turn 1

Accepted CHAT, took CHAT, passed. "ㅎㅇ 오늘도 도와줘서 고마워~"

> 안녕하세요! 도움이 됐다니 기뻐요. 오늘도 좋은 하루 보내세요.

35 characters
