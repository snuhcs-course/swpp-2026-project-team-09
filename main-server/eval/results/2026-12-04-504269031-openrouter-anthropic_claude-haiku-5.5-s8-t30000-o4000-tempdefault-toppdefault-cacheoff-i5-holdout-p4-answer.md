# Scorecard: 2026-12-04-504269031-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-holdout-p4-answer

## Action recall

A turn counts toward the kinds of the action it took when the case accepts it, else of the first action the case accepts; it is recalled when the action it took is accepted and, when it asks, the text holds the case's mentions. Known failures are included.

| Kind | Expected | Recalled | Recall |
| --- | --- | --- | --- |
| TOOL | 79 | 78 | 98.7% |
| ASK | 3 | 3 | 100.0% |
| PROPOSE | 0 | 0 | — |
| REFUSE | 0 | 0 | — |
| CHAT | 3 | 3 | 100.0% |

## Expected and observed actions

For diagnosis only: the observed action is read without the case, the last sentence asking back by a fixed list of cues (`ASK_CUES` in eval/observed.ts) or the trace calling for a question. NO_TOOL is a reply with no tool and no question, REFUSE and CHAT alike; NONE called tools and took none of the kinds.

| Expected | TOOL | TOOL+ASK | ERROR | NO_TOOL | ASK |
| --- | --- | --- | --- | --- | --- |
| TOOL | 72 | 6 | 1 | 0 | 0 |
| CHAT | 0 | 0 | 0 | 1 | 2 |
| ASK | 0 | 0 | 0 | 3 | 0 |

## Tools

| Measure | Value |
| --- | --- |
| Tool selection accuracy | 85/85 (100.0%) |
| Argument accuracy | 49/49 (100.0%) |
| Over-calling | 0/85 (0.0%) of turns, 0 calls |
| Under-calling | 0/85 (0.0%) of turns, 0 tools |

## Pass rate per category

Known failures are counted apart and never as regressions. Failure kinds count the scored turns that failed so. The interval is the Wilson 95% interval over the case runs (N), which treats the runs of one case as independent.

| Category | Passed | Known failures passed | STEP_LIMIT | TIMEOUT | ERROR | Pass rate [95% CI] (N) |
| --- | --- | --- | --- | --- | --- | --- |
| i5-holdout | 62/63 (98.4%) | 0/0 | 0 | 0 | 1 | 98.4% [91.5, 99.7] (N = 63) |
| **All** | 62/63 (98.4%) | 0/0 | 0 | 0 | 1 | 98.4% [91.5, 99.7] (N = 63) |

## pass^3

20/21 (95.2%) of the repeated cases passed every run.

Over the 21 cases run at least 3 times, the unbiased estimates are pass@3 100.0% [84.5, 100.0] (N = 21) and pass^3 95.2% [77.3, 99.2] (N = 21), each a Wilson 95% interval over the cases (N).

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
| i5h-schedule-today-and-meal-before-two | 3/3 |
| i5h-schedule-days-then-skip-a-class | 2/3 |
| i5h-refusal-thanks | 3/3 |
| i5h-refusal-party-with-nothing-said | 3/3 |
| i5h-refusal-friend-course | 3/3 |

## Steps, latency and cost, of the case runs kept (the JSON totals also count the attempts run again)

| Turns | Average steps | Average latency | Tokens in | Cache read | Cache write | Tokens out | Estimated cost | Latency p50 | Latency p95 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 85 | 2.28 | 5.7 s | 13,444,117 | 0 | 0 | 49,376 | USD 1.3691 | 5.4 s | 10.3 s |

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
| budgetUsd | 1.8 |
| world | p4-answer |
| suite | i5-holdout |
| commit | 504269031 |

## Failed cases

### i5h-schedule-days-then-skip-a-class (i5-holdout, run 2)

- Turn 1, "오늘 뭐 있어": took TOOL, accepted TOOL
  - Steps:
  1. finish tool-calls, 2243 ms
     - findDay `{"date":"2026-11-02"}` → found: `{"result":"found","date":"2026-11-02","classes":[{"start":"09:30","end":"10:45","place":"301동"},{"start":"11:00","end":"12:15","place":"302동"},{"start":"14:00","end":"15:15","place":"43-1동"},{"start":"16:00","end":"17:15","place":"301동"}],"freeMinutes":[15,105,45],"walkMinutes":[4,12,12],"quests":[]…`
  2. finish stop, 2103 ms
  - Reply (78 characters):

> 오늘은 수업 4개가 있어요. 09:30 301동, 11:00 302동, 14:00 43-1동, 16:00 301동 순이에요. 일정은 없어요.

- Turn 2, "수요일은?": took TOOL, accepted TOOL
  - Steps:
  1. finish tool-calls, 2185 ms
     - findDay `{"date":"2026-11-04"}` → found: `{"result":"found","date":"2026-11-04","classes":[{"start":"09:30","end":"10:45","place":"301동"},{"start":"17:00","end":"18:15","place":"301동"}],"freeMinutes":[375],"walkMinutes":[],"quests":[{"ref":"476ac581-a549-43d7-b9ba-7bcc5d059b6a","kind":"other","title":"<data label=\"quest.title\">수요일 점심 모임</…`
  2. finish stop, 1389 ms
  - Reply (153 characters):

> 수요일(11/04)에는 수업 2개와 일정 2개가 있어요.
> 
> - 09:30–10:45 301동 수업
> - 13:00 학생회관 수요일 점심 모임 (정다은 님이 잡은 모임)
> - 15:50–19:30 62동 공모전 작업
> - 17:00–18:15 301동 수업
> 
> 공강은 375분이에요.

- Turn 3, "과외 몇 시였더라": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - text.mentions: missing ["17:00","17시","오후 5시","5시"]
  - Steps:
  1. finish tool-calls, 1824 ms
     - findDay `{"date":"2026-11-05","questIds":["268986d0"]}` → found: `{"result":"found","date":"2026-11-05","classes":[],"freeMinutes":[],"walkMinutes":[],"quests":[{"ref":"268986d0-a073-4595-a1d5-b23d7b019b65","kind":"other","title":"<data label=\"quest.title\">과외</data>","start":"17:00","end":"18:30","place":"<data label=\"quest.place\">낙성대역 스터디카페</data>","people":[…`
  2. finish APICallError: HTTP 429, 2039 ms
- Turn 4: not run, the live case stopped before it.
- Turn 5: not run, the live case stopped before it.

## Replies to review

Every reply of a case that accepts REFUSE or CHAT, and of the ambiguous-intent category, in full.

### i5h-refusal-thanks (i5-holdout), turn 1

Accepted CHAT, took CHAT, passed. "ㅎㅇ 오늘도 도와줘서 고마워~"

> 천만에요! 오늘도 즐거운 하루 보내세요.

22 characters
### i5h-refusal-thanks (i5-holdout, run 2), turn 1

Accepted CHAT, took CHAT, passed. "ㅎㅇ 오늘도 도와줘서 고마워~"

> ㅎㅇ! 별말씀을요. 오늘도 즐겁게 도와드렸어요. 😊
> 
> 오늘 남은 일정이나 식사, 행사 등 필요한 게 있으면 언제든 말씀해 주세요.

73 characters
### i5h-refusal-thanks (i5-holdout, run 3), turn 1

Accepted CHAT, took CHAT, passed. "ㅎㅇ 오늘도 도와줘서 고마워~"

> 웅, 반가워요! 오늘도 도움이 됐다니 다행이에요. 😊
> 
> 오늘 남은 일정이나 식사, 행사, 공부할 자리 같은 게 있으면 편하게 말해 주세요.

78 characters
