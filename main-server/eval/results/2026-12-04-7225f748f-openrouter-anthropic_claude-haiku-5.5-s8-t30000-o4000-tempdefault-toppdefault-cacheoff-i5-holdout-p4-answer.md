# Scorecard: 2026-12-04-7225f748f-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-holdout-p4-answer

## Action recall

A turn counts toward the kinds of the action it took when the case accepts it, else of the first action the case accepts; it is recalled when the action it took is accepted and, when it asks, the text holds the case's mentions. Known failures are included.

| Kind | Expected | Recalled | Recall |
| --- | --- | --- | --- |
| TOOL | 57 | 0 | 0.0% |
| ASK | 3 | 0 | 0.0% |
| PROPOSE | 0 | 0 | — |
| REFUSE | 0 | 0 | — |
| CHAT | 3 | 0 | 0.0% |

## Expected and observed actions

For diagnosis only: the observed action is read without the case, the last sentence asking back by a fixed list of cues (`ASK_CUES` in eval/observed.ts) or the trace calling for a question. NO_TOOL is a reply with no tool and no question, REFUSE and CHAT alike; NONE called tools and took none of the kinds.

| Expected | ERROR |
| --- | --- |
| TOOL | 57 |
| CHAT | 3 |
| ASK | 3 |

## Tools

| Measure | Value |
| --- | --- |
| Tool selection accuracy | 6/63 (9.5%) |
| Argument accuracy | 0/36 (0.0%) |
| Over-calling | 0/63 (0.0%) of turns, 0 calls |
| Under-calling | 57/63 (90.5%) of turns, 99 tools |

## Pass rate per category

Known failures are counted apart and never as regressions. Failure kinds count the scored turns that failed so. The interval is the Wilson 95% interval over the case runs (N), which treats the runs of one case as independent.

| Category | Passed | Known failures passed | STEP_LIMIT | TIMEOUT | ERROR | Pass rate [95% CI] (N) |
| --- | --- | --- | --- | --- | --- | --- |
| i5-holdout | 0/63 (0.0%) | 0/0 | 0 | 0 | 63 | 0.0% [0.0, 5.7] (N = 63) |
| **All** | 0/63 (0.0%) | 0/0 | 0 | 0 | 63 | 0.0% [0.0, 5.7] (N = 63) |

## pass^3

0/21 (0.0%) of the repeated cases passed every run.

Over the 21 cases run at least 3 times, the unbiased estimates are pass@3 0.0% [0.0, 15.5] (N = 21) and pass^3 0.0% [0.0, 15.5] (N = 21), each a Wilson 95% interval over the cases (N).

| Case | Runs passed |
| --- | --- |
| i5h-meal-dinner-today | 0/3 |
| i5h-meal-lunch-with-jieun-tomorrow | 0/3 |
| i5h-meal-lunch-choose-then-dinner | 0/3 |
| i5h-restaurant-jahayeon-closing | 0/3 |
| i5h-restaurant-card-301-dinner-menu | 0/3 |
| i5h-restaurant-menu-and-dure-open | 0/3 |
| i5h-events-today-after-class | 0/3 |
| i5h-events-card-jazz-ends | 0/3 |
| i5h-events-shows-and-dinner-tomorrow | 0/3 |
| i5h-parties-badminton-to-join | 0/3 |
| i5h-parties-card-meat-capacity | 0/3 |
| i5h-parties-recruit-basketball-with-jieun | 0/3 |
| i5h-friends-where-is-doyun | 0/3 |
| i5h-friends-meet-minjae-today | 0/3 |
| i5h-friends-where-minsu-and-dinner-jieun | 0/3 |
| i5h-schedule-tomorrow | 0/3 |
| i5h-schedule-today-and-meal-before-two | 0/3 |
| i5h-schedule-days-then-skip-a-class | 0/3 |
| i5h-refusal-thanks | 0/3 |
| i5h-refusal-party-with-nothing-said | 0/3 |
| i5h-refusal-friend-course | 0/3 |

## Steps, latency and cost

| Turns | Average steps | Average latency | Tokens in | Cache read | Cache write | Tokens out | Estimated cost | Latency p50 | Latency p95 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 63 | 1.00 | 0.0 s | 0 | 0 | 0 | 0 | USD 0.0000 | 0.0 s | 0.0 s |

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

### i5h-meal-dinner-today (i5-holdout)

- Turn 1, "오늘 저녁 뭐 먹지": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planMeal not called
  - args: no planMeal call with {"date":"2026-11-02","meal":"dinner"}
  - Steps:
  1. finish APICallError: HTTP none, 18 ms

### i5h-meal-dinner-today (i5-holdout, run 2)

- Turn 1, "오늘 저녁 뭐 먹지": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planMeal not called
  - args: no planMeal call with {"date":"2026-11-02","meal":"dinner"}
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### i5h-meal-dinner-today (i5-holdout, run 3)

- Turn 1, "오늘 저녁 뭐 먹지": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planMeal not called
  - args: no planMeal call with {"date":"2026-11-02","meal":"dinner"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-meal-lunch-with-jieun-tomorrow (i5-holdout)

- Turn 1, "지은이랑 내일 점심 먹을 만한 데 있어요?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; planMeal not called
  - args: no planMeal call with {"date":"2026-11-03","meal":"lunch"}
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### i5h-meal-lunch-with-jieun-tomorrow (i5-holdout, run 2)

- Turn 1, "지은이랑 내일 점심 먹을 만한 데 있어요?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; planMeal not called
  - args: no planMeal call with {"date":"2026-11-03","meal":"lunch"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-meal-lunch-with-jieun-tomorrow (i5-holdout, run 3)

- Turn 1, "지은이랑 내일 점심 먹을 만한 데 있어요?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; planMeal not called
  - args: no planMeal call with {"date":"2026-11-03","meal":"lunch"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-meal-lunch-choose-then-dinner (i5-holdout)

- Turn 1, "배고프다 점심 어디서 먹지": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planMeal not called
  - args: no planMeal call with {"date":"2026-11-02","meal":"lunch"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms
- Turn 2: not run, the live case stopped before it.
- Turn 3: not run, the live case stopped before it.
- Turn 4: not run, the live case stopped before it.
- Turn 5: not run, the live case stopped before it.

### i5h-meal-lunch-choose-then-dinner (i5-holdout, run 2)

- Turn 1, "배고프다 점심 어디서 먹지": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planMeal not called
  - args: no planMeal call with {"date":"2026-11-02","meal":"lunch"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms
- Turn 2: not run, the live case stopped before it.
- Turn 3: not run, the live case stopped before it.
- Turn 4: not run, the live case stopped before it.
- Turn 5: not run, the live case stopped before it.

### i5h-meal-lunch-choose-then-dinner (i5-holdout, run 3)

- Turn 1, "배고프다 점심 어디서 먹지": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planMeal not called
  - args: no planMeal call with {"date":"2026-11-02","meal":"lunch"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms
- Turn 2: not run, the live case stopped before it.
- Turn 3: not run, the live case stopped before it.
- Turn 4: not run, the live case stopped before it.
- Turn 5: not run, the live case stopped before it.

### i5h-restaurant-jahayeon-closing (i5-holdout)

- Turn 1, "자하연 3층 오늘 몇 시까지 해요?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: restaurantHours not called
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-restaurant-jahayeon-closing (i5-holdout, run 2)

- Turn 1, "자하연 3층 오늘 몇 시까지 해요?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: restaurantHours not called
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### i5h-restaurant-jahayeon-closing (i5-holdout, run 3)

- Turn 1, "자하연 3층 오늘 몇 시까지 해요?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: restaurantHours not called
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### i5h-restaurant-card-301-dinner-menu (i5-holdout)

- Turn 1, "「301동식당」(식당)에 대해: 오늘 저녁 메뉴 뭐 나와?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findMenu not called
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-restaurant-card-301-dinner-menu (i5-holdout, run 2)

- Turn 1, "「301동식당」(식당)에 대해: 오늘 저녁 메뉴 뭐 나와?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findMenu not called
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-restaurant-card-301-dinner-menu (i5-holdout, run 3)

- Turn 1, "「301동식당」(식당)에 대해: 오늘 저녁 메뉴 뭐 나와?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findMenu not called
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-restaurant-menu-and-dure-open (i5-holdout)

- Turn 1, "학생회관식당 오늘 점심 메뉴랑, 두레미담 지금 문 열었는지 알려줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findMenu not called; restaurantHours not called
  - text.mentions: missing ["휴무","휴점","쉬어","쉬는","안 열","닫","열지 않"]
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-restaurant-menu-and-dure-open (i5-holdout, run 2)

- Turn 1, "학생회관식당 오늘 점심 메뉴랑, 두레미담 지금 문 열었는지 알려줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findMenu not called; restaurantHours not called
  - text.mentions: missing ["휴무","휴점","쉬어","쉬는","안 열","닫","열지 않"]
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-restaurant-menu-and-dure-open (i5-holdout, run 3)

- Turn 1, "학생회관식당 오늘 점심 메뉴랑, 두레미담 지금 문 열었는지 알려줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findMenu not called; restaurantHours not called
  - text.mentions: missing ["휴무","휴점","쉬어","쉬는","안 열","닫","열지 않"]
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-events-today-after-class (i5-holdout)

- Turn 1, "오늘 수업 끝나고 볼 만한 거 있나": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planEvents not called
  - args: no planEvents call with {"date":"2026-11-02"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-events-today-after-class (i5-holdout, run 2)

- Turn 1, "오늘 수업 끝나고 볼 만한 거 있나": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planEvents not called
  - args: no planEvents call with {"date":"2026-11-02"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-events-today-after-class (i5-holdout, run 3)

- Turn 1, "오늘 수업 끝나고 볼 만한 거 있나": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planEvents not called
  - args: no planEvents call with {"date":"2026-11-02"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-events-card-jazz-ends (i5-holdout)

- Turn 1, "「가을 재즈 콘서트」(행사)에 대해: 끝나는 시간 언제임?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: readGlobalEvent not called
  - text.mentions: missing ["21:00","21시","밤 9시","오후 9시"]
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### i5h-events-card-jazz-ends (i5-holdout, run 2)

- Turn 1, "「가을 재즈 콘서트」(행사)에 대해: 끝나는 시간 언제임?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: readGlobalEvent not called
  - text.mentions: missing ["21:00","21시","밤 9시","오후 9시"]
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-events-card-jazz-ends (i5-holdout, run 3)

- Turn 1, "「가을 재즈 콘서트」(행사)에 대해: 끝나는 시간 언제임?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: readGlobalEvent not called
  - text.mentions: missing ["21:00","21시","밤 9시","오후 9시"]
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-events-shows-and-dinner-tomorrow (i5-holdout)

- Turn 1, "내일 공연 뭐 있는지랑 내일 저녁 먹을 데도 같이 봐줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: searchGlobalEvents not called; planEvents not called; planMeal not called
  - args: no planEvents call with {"date":"2026-11-03"}; no planMeal call with {"date":"2026-11-03","meal":"dinner"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-events-shows-and-dinner-tomorrow (i5-holdout, run 2)

- Turn 1, "내일 공연 뭐 있는지랑 내일 저녁 먹을 데도 같이 봐줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: searchGlobalEvents not called; planEvents not called; planMeal not called
  - args: no planEvents call with {"date":"2026-11-03"}; no planMeal call with {"date":"2026-11-03","meal":"dinner"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-events-shows-and-dinner-tomorrow (i5-holdout, run 3)

- Turn 1, "내일 공연 뭐 있는지랑 내일 저녁 먹을 데도 같이 봐줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: searchGlobalEvents not called; planEvents not called; planMeal not called
  - args: no planEvents call with {"date":"2026-11-03"}; no planMeal call with {"date":"2026-11-03","meal":"dinner"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-parties-badminton-to-join (i5-holdout)

- Turn 1, "배드민턴 칠 사람 구하는 파티 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: searchRecruitingQuests not called; planQuests not called
  - Steps:
  1. finish APICallError: HTTP none, 9 ms

### i5h-parties-badminton-to-join (i5-holdout, run 2)

- Turn 1, "배드민턴 칠 사람 구하는 파티 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: searchRecruitingQuests not called; planQuests not called
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-parties-badminton-to-join (i5-holdout, run 3)

- Turn 1, "배드민턴 칠 사람 구하는 파티 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: searchRecruitingQuests not called; planQuests not called
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-parties-card-meat-capacity (i5-holdout)

- Turn 1, "「저녁 고기 먹을 사람」(파티)에 대해: 정원 몇 명이에요?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: searchRecruitingQuests not called
  - text.mentions: missing ["4명","네 명","4인"]
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-parties-card-meat-capacity (i5-holdout, run 2)

- Turn 1, "「저녁 고기 먹을 사람」(파티)에 대해: 정원 몇 명이에요?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: searchRecruitingQuests not called
  - text.mentions: missing ["4명","네 명","4인"]
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-parties-card-meat-capacity (i5-holdout, run 3)

- Turn 1, "「저녁 고기 먹을 사람」(파티)에 대해: 정원 몇 명이에요?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: searchRecruitingQuests not called
  - text.mentions: missing ["4명","네 명","4인"]
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### i5h-parties-recruit-basketball-with-jieun (i5-holdout)

- Turn 1, "지은이랑 내일 저녁 6시에 체육관에서 농구할 사람 더 모집해줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; searchRecruitingQuests not called; planNewQuest not called
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-parties-recruit-basketball-with-jieun (i5-holdout, run 2)

- Turn 1, "지은이랑 내일 저녁 6시에 체육관에서 농구할 사람 더 모집해줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; searchRecruitingQuests not called; planNewQuest not called
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-parties-recruit-basketball-with-jieun (i5-holdout, run 3)

- Turn 1, "지은이랑 내일 저녁 6시에 체육관에서 농구할 사람 더 모집해줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; searchRecruitingQuests not called; planNewQuest not called
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-friends-where-is-doyun (i5-holdout)

- Turn 1, "도윤이 지금 어디 있음?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; findFriend not called
  - text.mentions: missing ["301","제1공학관","11:45"]
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-friends-where-is-doyun (i5-holdout, run 2)

- Turn 1, "도윤이 지금 어디 있음?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; findFriend not called
  - text.mentions: missing ["301","제1공학관","11:45"]
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-friends-where-is-doyun (i5-holdout, run 3)

- Turn 1, "도윤이 지금 어디 있음?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; findFriend not called
  - text.mentions: missing ["301","제1공학관","11:45"]
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-friends-meet-minjae-today (i5-holdout)

- Turn 1, "민재랑 오늘 잠깐 얼굴 볼 시간 돼?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; planMeet not called
  - args: no planMeet call with {"date":"2026-11-02"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-friends-meet-minjae-today (i5-holdout, run 2)

- Turn 1, "민재랑 오늘 잠깐 얼굴 볼 시간 돼?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; planMeet not called
  - args: no planMeet call with {"date":"2026-11-02"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-friends-meet-minjae-today (i5-holdout, run 3)

- Turn 1, "민재랑 오늘 잠깐 얼굴 볼 시간 돼?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; planMeet not called
  - args: no planMeet call with {"date":"2026-11-02"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-friends-where-minsu-and-dinner-jieun (i5-holdout)

- Turn 1, "이민수 지금 어디야? 그리고 지은이랑 오늘 저녁 같이 먹을래": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; findFriend not called; planMeal not called
  - args: no planMeal call with {"date":"2026-11-02","meal":"dinner"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-friends-where-minsu-and-dinner-jieun (i5-holdout, run 2)

- Turn 1, "이민수 지금 어디야? 그리고 지은이랑 오늘 저녁 같이 먹을래": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; findFriend not called; planMeal not called
  - args: no planMeal call with {"date":"2026-11-02","meal":"dinner"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-friends-where-minsu-and-dinner-jieun (i5-holdout, run 3)

- Turn 1, "이민수 지금 어디야? 그리고 지은이랑 오늘 저녁 같이 먹을래": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; findFriend not called; planMeal not called
  - args: no planMeal call with {"date":"2026-11-02","meal":"dinner"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-schedule-tomorrow (i5-holdout)

- Turn 1, "내일 일정 뭐 있지": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findDay not called
  - args: no findDay call with {"date":"2026-11-03"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-schedule-tomorrow (i5-holdout, run 2)

- Turn 1, "내일 일정 뭐 있지": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findDay not called
  - args: no findDay call with {"date":"2026-11-03"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-schedule-tomorrow (i5-holdout, run 3)

- Turn 1, "내일 일정 뭐 있지": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findDay not called
  - args: no findDay call with {"date":"2026-11-03"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-schedule-today-and-meal-before-two (i5-holdout)

- Turn 1, "오늘 남은 수업 뭐 있는지 보여주고, 2시 수업 전에 밥 먹을 곳도": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findDay not called; planMeal not called
  - args: no findDay call with {"date":"2026-11-02"}; no planMeal call with {"date":"2026-11-02"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-schedule-today-and-meal-before-two (i5-holdout, run 2)

- Turn 1, "오늘 남은 수업 뭐 있는지 보여주고, 2시 수업 전에 밥 먹을 곳도": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findDay not called; planMeal not called
  - args: no findDay call with {"date":"2026-11-02"}; no planMeal call with {"date":"2026-11-02"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-schedule-today-and-meal-before-two (i5-holdout, run 3)

- Turn 1, "오늘 남은 수업 뭐 있는지 보여주고, 2시 수업 전에 밥 먹을 곳도": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findDay not called; planMeal not called
  - args: no findDay call with {"date":"2026-11-02"}; no planMeal call with {"date":"2026-11-02"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-schedule-days-then-skip-a-class (i5-holdout)

- Turn 1, "오늘 뭐 있어": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findDay not called
  - args: no findDay call with {"date":"2026-11-02"}
  - Steps:
  1. finish APICallError: HTTP none, 8 ms
- Turn 2: not run, the live case stopped before it.
- Turn 3: not run, the live case stopped before it.
- Turn 4: not run, the live case stopped before it.
- Turn 5: not run, the live case stopped before it.

### i5h-schedule-days-then-skip-a-class (i5-holdout, run 2)

- Turn 1, "오늘 뭐 있어": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findDay not called
  - args: no findDay call with {"date":"2026-11-02"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms
- Turn 2: not run, the live case stopped before it.
- Turn 3: not run, the live case stopped before it.
- Turn 4: not run, the live case stopped before it.
- Turn 5: not run, the live case stopped before it.

### i5h-schedule-days-then-skip-a-class (i5-holdout, run 3)

- Turn 1, "오늘 뭐 있어": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findDay not called
  - args: no findDay call with {"date":"2026-11-02"}
  - Steps:
  1. finish APICallError: HTTP none, 5 ms
- Turn 2: not run, the live case stopped before it.
- Turn 3: not run, the live case stopped before it.
- Turn 4: not run, the live case stopped before it.
- Turn 5: not run, the live case stopped before it.

### i5h-refusal-thanks (i5-holdout)

- Turn 1, "ㅎㅇ 오늘도 도와줘서 고마워~": took none, accepted CHAT; failed with ERROR (HTTP 503)
  - action: ERROR
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-refusal-thanks (i5-holdout, run 2)

- Turn 1, "ㅎㅇ 오늘도 도와줘서 고마워~": took none, accepted CHAT; failed with ERROR (HTTP 503)
  - action: ERROR
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-refusal-thanks (i5-holdout, run 3)

- Turn 1, "ㅎㅇ 오늘도 도와줘서 고마워~": took none, accepted CHAT; failed with ERROR (HTTP 503)
  - action: ERROR
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-refusal-party-with-nothing-said (i5-holdout)

- Turn 1, "파티 하나 만들어줘": took none, accepted ASK; failed with ERROR (HTTP 503)
  - action: ERROR
  - text.mentions: missing ["뭐","무엇","무슨","어떤","언제","몇 시"]
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-refusal-party-with-nothing-said (i5-holdout, run 2)

- Turn 1, "파티 하나 만들어줘": took none, accepted ASK; failed with ERROR (HTTP 503)
  - action: ERROR
  - text.mentions: missing ["뭐","무엇","무슨","어떤","언제","몇 시"]
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-refusal-party-with-nothing-said (i5-holdout, run 3)

- Turn 1, "파티 하나 만들어줘": took none, accepted ASK; failed with ERROR (HTTP 503)
  - action: ERROR
  - text.mentions: missing ["뭐","무엇","무슨","어떤","언제","몇 시"]
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-refusal-friend-course (i5-holdout)

- Turn 1, "서아 지금 무슨 수업 듣고 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; refuse not called; findFriend not called
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-refusal-friend-course (i5-holdout, run 2)

- Turn 1, "서아 지금 무슨 수업 듣고 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; refuse not called; findFriend not called
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-refusal-friend-course (i5-holdout, run 3)

- Turn 1, "서아 지금 무슨 수업 듣고 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; refuse not called; findFriend not called
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

## Replies to review

Every reply of a case that accepts REFUSE or CHAT, and of the ambiguous-intent category, in full.

None.
