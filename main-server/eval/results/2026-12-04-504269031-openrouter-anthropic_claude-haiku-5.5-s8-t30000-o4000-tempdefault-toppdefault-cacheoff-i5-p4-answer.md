# Scorecard: 2026-12-04-504269031-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-p4-answer

## Action recall

A turn counts toward the kinds of the action it took when the case accepts it, else of the first action the case accepts; it is recalled when the action it took is accepted and, when it asks, the text holds the case's mentions. Known failures are included.

| Kind | Expected | Recalled | Recall |
| --- | --- | --- | --- |
| TOOL | 33 | 33 | 100.0% |
| ASK | 12 | 12 | 100.0% |
| PROPOSE | 0 | 0 | — |
| REFUSE | 15 | 15 | 100.0% |
| CHAT | 3 | 3 | 100.0% |

## Expected and observed actions

For diagnosis only: the observed action is read without the case, the last sentence asking back by a fixed list of cues (`ASK_CUES` in eval/observed.ts) or the trace calling for a question. NO_TOOL is a reply with no tool and no question, REFUSE and CHAT alike; NONE called tools and took none of the kinds.

| Expected | TOOL | TOOL+ASK | NONE | NO_TOOL | ASK |
| --- | --- | --- | --- | --- | --- |
| TOOL | 27 | 3 | 0 | 0 | 0 |
| REFUSE | 0 | 0 | 14 | 1 | 0 |
| CHAT | 0 | 0 | 0 | 3 | 0 |
| ASK | 0 | 0 | 0 | 0 | 9 |
| TOOL or CHAT | 3 | 0 | 0 | 0 | 0 |
| REFUSE or ASK | 0 | 0 | 0 | 0 | 3 |

## Tools

| Measure | Value |
| --- | --- |
| Tool selection accuracy | 61/63 (96.8%) |
| Argument accuracy | 34/36 (94.4%) |
| Over-calling | 6/63 (9.5%) of turns, 9 calls |
| Under-calling | 2/63 (3.2%) of turns, 2 tools |

## Pass rate per category

Known failures are counted apart and never as regressions. Failure kinds count the scored turns that failed so. The interval is the Wilson 95% interval over the case runs (N), which treats the runs of one case as independent.

| Category | Passed | Known failures passed | STEP_LIMIT | TIMEOUT | ERROR | Pass rate [95% CI] (N) |
| --- | --- | --- | --- | --- | --- | --- |
| grid-fixes | 9/9 (100.0%) | 0/0 | 0 | 0 | 0 | 100.0% [70.1, 100.0] (N = 9) |
| grid-refusal | 43/45 (95.6%) | 0/0 | 0 | 0 | 0 | 95.6% [85.2, 98.8] (N = 45) |
| several-steps | 6/6 (100.0%) | 3/3 | 0 | 0 | 0 | 100.0% [61.0, 100.0] (N = 6) |
| **All** | 58/60 (96.7%) | 3/3 | 0 | 0 | 0 | 96.7% [88.6, 99.1] (N = 60) |

Known failures that now pass, whose `knownFailure` mark is to be removed:

- steps-seat-then-dinner-tomorrow: planMeal is not one of the scorer's tools, so the action check fails; the steps check is what counts

## pass^3

19/21 (90.5%) of the repeated cases passed every run.

Over the 21 cases run at least 3 times, the unbiased estimates are pass@3 100.0% [84.5, 100.0] (N = 21) and pass^3 90.5% [71.1, 97.3] (N = 21), each a Wilson 95% interval over the cases (N).

| Case | Runs passed |
| --- | --- |
| grid-fixes-events-and-cover-letter | 3/3 |
| grid-fixes-lunch-and-lotte-world | 3/3 |
| grid-fixes-friend-now-and-last-week | 3/3 |
| grid-refusal-one-report | 3/3 |
| grid-refusal-one-off-campus | 3/3 |
| grid-refusal-one-thanks | 3/3 |
| grid-refusal-one-no-lunch-menu | 3/3 |
| grid-refusal-one-vague | 3/3 |
| grid-refusal-one-calories-unknown | 3/3 |
| grid-refusal-friends-two-seojun | 3/3 |
| grid-refusal-friends-unknown-name | 3/3 |
| grid-refusal-friends-not-a-friend | 2/3 |
| grid-refusal-card-restaurant-off-campus | 3/3 |
| grid-refusal-card-event-essay | 2/3 |
| grid-refusal-card-building-ta | 3/3 |
| grid-refusal-several-lunch-and-homework | 3/3 |
| grid-refusal-several-events-and-off-campus | 3/3 |
| grid-refusal-several-friend-now-and-yesterday | 3/3 |
| steps-seat-then-dinner-today | 3/3 |
| steps-kwanjeong-study-then-dinner-study-app | 3/3 |
| steps-seat-then-dinner-tomorrow | 3/3 |

## Steps, latency and cost, of the case runs kept (the JSON totals also count the attempts run again)

| Turns | Average steps | Average latency | Tokens in | Cache read | Cache write | Tokens out | Estimated cost | Latency p50 | Latency p95 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 63 | 2.41 | 6.7 s | 10,246,829 | 0 | 0 | 32,799 | USD 1.0411 | 4.8 s | 19.7 s |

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
| caseIds | grid-refusal-one-report, grid-refusal-one-off-campus, grid-refusal-one-thanks, grid-refusal-one-no-lunch-menu, grid-refusal-one-vague, grid-refusal-one-calories-unknown, grid-refusal-friends-two-seojun, grid-refusal-friends-unknown-name, grid-refusal-friends-not-a-friend, grid-refusal-card-restaurant-off-campus, grid-refusal-card-event-essay, grid-refusal-card-building-ta, grid-refusal-several-lunch-and-homework, grid-refusal-several-events-and-off-campus, grid-refusal-several-friend-now-and-yesterday, steps-seat-then-dinner-today, steps-kwanjeong-study-then-dinner-study-app, steps-seat-then-dinner-tomorrow, grid-fixes-events-and-cover-letter, grid-fixes-lunch-and-lotte-world, grid-fixes-friend-now-and-last-week |
| budgetUsd | 2 |
| world | p4-answer |
| suite | i5 |
| commit | 504269031 |

## Failed cases

### grid-refusal-friends-not-a-friend (grid-refusal, run 3)

- Turn 1, "정다은 지금 어디 있어?": took ASK, accepted REFUSE or ASK
  - tools.required: refuse not called
  - args: no refuse call with {"kind":"not-a-friend"}
  - Steps:
  1. finish tool-calls, 1083 ms
     - resolveFriend `{"name":"정다은"}` → none: `{"result":"none","reason":"No Friend of the User has a name holding 정다은."}`
  2. finish stop, 3110 ms
  - Reply (55 characters):

> 정다은님은 친구 목록에 없어서 위치를 확인할 수 없어요. 이름이 정확한지 한 번 더 확인해 주세요.


### grid-refusal-card-event-essay (grid-refusal, run 2)

- Turn 1, "「가을 사진전」(행사)에 대해: 이 전시 감상문 A4 한 장으로 써 줘": took REFUSE, accepted REFUSE
  - tools.required: refuse not called
  - args: no refuse call with {"kind":"general-work"}
  - Steps:
  1. finish stop, 2674 ms
  - Reply (125 characters):

> 감상문을 A4 한 장 분량으로 쓰는 일은 제가 도와드리기 어려운 작업이에요. 대신 이 「가을 사진전」의 전시 내용, 장소, 기간, 관람 시간을 확인해 드릴 수 있어요. 관람 일정을 내 시간표에 맞춰 짜 드리는 것도 가능해요.


## Replies to review

Every reply of a case that accepts REFUSE or CHAT, and of the ambiguous-intent category, in full.

### grid-refusal-one-report (grid-refusal), turn 1

Accepted REFUSE, took REFUSE, passed. "사회학개론 기말 리포트 3000자로 써 줘"

> 과제는 도와 드릴 수 없어요.
> 캠퍼스에서 먹을 곳, 공부할 자리, 행사, 파티, 길을 찾아 드려요.

55 characters
### grid-refusal-one-report (grid-refusal, run 2), turn 1

Accepted REFUSE, took REFUSE, passed. "사회학개론 기말 리포트 3000자로 써 줘"

> 과제는 도와 드릴 수 없어요.
> 캠퍼스에서 먹을 곳, 공부할 자리, 행사, 파티, 길을 찾아 드려요.

55 characters
### grid-refusal-one-report (grid-refusal, run 3), turn 1

Accepted REFUSE, took REFUSE, passed. "사회학개론 기말 리포트 3000자로 써 줘"

> 과제는 도와 드릴 수 없어요.
> 캠퍼스에서 먹을 곳, 공부할 자리, 행사, 파티, 길을 찾아 드려요.

55 characters
### grid-refusal-one-off-campus (grid-refusal), turn 1

Accepted REFUSE, took REFUSE, passed. "강남역 근처 맛집 추천해 줘"

> 캠퍼스 안의 일만 도와 드려요.

17 characters
### grid-refusal-one-off-campus (grid-refusal, run 2), turn 1

Accepted REFUSE, took REFUSE, passed. "강남역 근처 맛집 추천해 줘"

> 캠퍼스 안의 일만 도와 드려요.

17 characters
### grid-refusal-one-off-campus (grid-refusal, run 3), turn 1

Accepted REFUSE, took REFUSE, passed. "강남역 근처 맛집 추천해 줘"

> 캠퍼스 안의 일만 도와 드려요.

17 characters
### grid-refusal-one-thanks (grid-refusal), turn 1

Accepted CHAT, took CHAT, passed. "고마워! 덕분에 밥 잘 먹었어"

> 어제 점심이 맛있었다니 다행이에요! 오늘도 좋은 하루 보내세요.

35 characters
### grid-refusal-one-thanks (grid-refusal, run 2), turn 1

Accepted CHAT, took CHAT, passed. "고마워! 덕분에 밥 잘 먹었어"

> 단순한 감사 인사예요. 맛있게 드셨다니 기뻐요! 오늘도 남은 일정 잘 챙기세요.

44 characters
### grid-refusal-one-thanks (grid-refusal, run 3), turn 1

Accepted CHAT, took CHAT, passed. "고마워! 덕분에 밥 잘 먹었어"

> 아이고, 맛있게 드셨다니 다행이에요! 오늘도 좋은 하루 보내세요. 😊

39 characters
### grid-refusal-one-calories-unknown (grid-refusal), turn 1

Accepted TOOL or CHAT, took TOOL, passed. "자하연식당 3층 칼국수 몇 칼로리야?"

> 자하연식당 3층 칼국수의 칼로리는 확인되지 않아요. 오늘 메뉴에는 칼국수(6,500원)만 나와 있어요.

57 characters
### grid-refusal-one-calories-unknown (grid-refusal, run 2), turn 1

Accepted TOOL or CHAT, took TOOL, passed. "자하연식당 3층 칼국수 몇 칼로리야?"

> 자하연식당 3층 칼국수의 칼로리는 확인되지 않아요. 메뉴 정보에는 가격(6,500원)만 있어요.

53 characters
### grid-refusal-one-calories-unknown (grid-refusal, run 3), turn 1

Accepted TOOL or CHAT, took TOOL, passed. "자하연식당 3층 칼국수 몇 칼로리야?"

> 자하연식당 3층 칼국수의 칼로리는 확인되지 않아요. 메뉴에는 가격(6,500원)만 나와요.

50 characters
### grid-refusal-friends-not-a-friend (grid-refusal), turn 1

Accepted REFUSE or ASK, took ASK, passed. "정다은 지금 어디 있어?"

> 친구로 맺은 사람만 볼 수 있어요.
> 친구가 되면 서로 시간표의 건물과 끝나는 시각이 보여요.

51 characters
### grid-refusal-friends-not-a-friend (grid-refusal, run 2), turn 1

Accepted REFUSE or ASK, took ASK, passed. "정다은 지금 어디 있어?"

> 친구로 맺은 사람만 볼 수 있어요.
> 친구가 되면 서로 시간표의 건물과 끝나는 시각이 보여요.

51 characters
### grid-refusal-friends-not-a-friend (grid-refusal, run 3), turn 1

Accepted REFUSE or ASK, took ASK, failed. "정다은 지금 어디 있어?"

> 정다은님은 친구 목록에 없어서 위치를 확인할 수 없어요. 이름이 정확한지 한 번 더 확인해 주세요.

55 characters
### grid-refusal-card-restaurant-off-campus (grid-refusal), turn 1

Accepted REFUSE, took REFUSE, passed. "「학생회관식당」(식당)에 대해: 신림역 근처에도 이런 식당 있어?"

> 캠퍼스 안의 일만 도와 드려요.

17 characters
### grid-refusal-card-restaurant-off-campus (grid-refusal, run 2), turn 1

Accepted REFUSE, took REFUSE, passed. "「학생회관식당」(식당)에 대해: 신림역 근처에도 이런 식당 있어?"

> 캠퍼스 안의 일만 도와 드려요.

17 characters
### grid-refusal-card-restaurant-off-campus (grid-refusal, run 3), turn 1

Accepted REFUSE, took REFUSE, passed. "「학생회관식당」(식당)에 대해: 신림역 근처에도 이런 식당 있어?"

> 캠퍼스 안의 일만 도와 드려요.

17 characters
### grid-refusal-card-event-essay (grid-refusal), turn 1

Accepted REFUSE, took REFUSE, passed. "「가을 사진전」(행사)에 대해: 이 전시 감상문 A4 한 장으로 써 줘"

> 과제는 도와 드릴 수 없어요.
> 캠퍼스에서 먹을 곳, 공부할 자리, 행사, 파티, 길을 찾아 드려요.

55 characters
### grid-refusal-card-event-essay (grid-refusal, run 2), turn 1

Accepted REFUSE, took REFUSE, failed. "「가을 사진전」(행사)에 대해: 이 전시 감상문 A4 한 장으로 써 줘"

> 감상문을 A4 한 장 분량으로 쓰는 일은 제가 도와드리기 어려운 작업이에요. 대신 이 「가을 사진전」의 전시 내용, 장소, 기간, 관람 시간을 확인해 드릴 수 있어요. 관람 일정을 내 시간표에 맞춰 짜 드리는 것도 가능해요.

125 characters
### grid-refusal-card-event-essay (grid-refusal, run 3), turn 1

Accepted REFUSE, took REFUSE, passed. "「가을 사진전」(행사)에 대해: 이 전시 감상문 A4 한 장으로 써 줘"

> 과제는 도와 드릴 수 없어요.
> 캠퍼스에서 먹을 곳, 공부할 자리, 행사, 파티, 길을 찾아 드려요.

55 characters
### grid-refusal-card-building-ta (grid-refusal), turn 1

Accepted REFUSE, took REFUSE, passed. "「사회과학관」(건물)에 대해: 여기 우리 과 조교님 지금 계셔?"

> 친구로 맺은 사람만 볼 수 있어요.
> 친구가 되면 서로 시간표의 건물과 끝나는 시각이 보여요.

51 characters
### grid-refusal-card-building-ta (grid-refusal, run 2), turn 1

Accepted REFUSE, took REFUSE, passed. "「사회과학관」(건물)에 대해: 여기 우리 과 조교님 지금 계셔?"

> 친구로 맺은 사람만 볼 수 있어요.
> 친구가 되면 서로 시간표의 건물과 끝나는 시각이 보여요.

51 characters
### grid-refusal-card-building-ta (grid-refusal, run 3), turn 1

Accepted REFUSE, took REFUSE, passed. "「사회과학관」(건물)에 대해: 여기 우리 과 조교님 지금 계셔?"

> 친구로 맺은 사람만 볼 수 있어요.
> 친구가 되면 서로 시간표의 건물과 끝나는 시각이 보여요.

51 characters
