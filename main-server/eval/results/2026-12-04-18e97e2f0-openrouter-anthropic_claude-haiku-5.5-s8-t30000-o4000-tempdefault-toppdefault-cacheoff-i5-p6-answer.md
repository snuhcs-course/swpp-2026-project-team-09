# Scorecard: 2026-12-04-18e97e2f0-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-p6-answer

## Action recall

A turn counts toward the kinds of the action it took when the case accepts it, else of the first action the case accepts; it is recalled when the action it took is accepted and, when it asks, the text holds the case's mentions. Known failures are included.

| Kind | Expected | Recalled | Recall |
| --- | --- | --- | --- |
| TOOL | 12 | 9 | 75.0% |
| ASK | 0 | 0 | — |
| PROPOSE | 0 | 0 | — |
| REFUSE | 0 | 0 | — |
| CHAT | 0 | 0 | — |

## Expected and observed actions

For diagnosis only: the observed action is read without the case, the last sentence asking back by a fixed list of cues (`ASK_CUES` in eval/observed.ts) or the trace calling for a question. NO_TOOL is a reply with no tool and no question, REFUSE and CHAT alike; NONE called tools and took none of the kinds.

| Expected | TOOL | TOOL+ASK |
| --- | --- | --- |
| TOOL | 6 | 6 |

## Tools

| Measure | Value |
| --- | --- |
| Tool selection accuracy | 9/12 (75.0%) |
| Argument accuracy | 3/3 (100.0%) |
| Over-calling | 3/12 (25.0%) of turns, 6 calls |
| Under-calling | 3/12 (25.0%) of turns, 3 tools |

## Pass rate per category

Known failures are counted apart and never as regressions. Failure kinds count the scored turns that failed so. The interval is the Wilson 95% interval over the case runs (N), which treats the runs of one case as independent.

| Category | Passed | Known failures passed | STEP_LIMIT | TIMEOUT | ERROR | Pass rate [95% CI] (N) |
| --- | --- | --- | --- | --- | --- | --- |
| study-plan | 0/6 (0.0%) | 0/0 | 0 | 0 | 0 | 0.0% [0.0, 39.0] (N = 6) |
| **All** | 0/6 (0.0%) | 0/0 | 0 | 0 | 0 | 0.0% [0.0, 39.0] (N = 6) |

## pass^3

0/2 (0.0%) of the repeated cases passed every run.

Over the 2 cases run at least 3 times, the unbiased estimates are pass@3 0.0% [0.0, 65.8] (N = 2) and pass^3 0.0% [0.0, 65.8] (N = 2), each a Wilson 95% interval over the cases (N).

| Case | Runs passed |
| --- | --- |
| study-plan-choose-second | 0/3 |
| study-plan-book-kwanjeong-shown | 0/3 |

## Steps, latency and cost, of the case runs kept (the JSON totals also count the attempts run again)

| Turns | Average steps | Average latency | Tokens in | Cache read | Cache write | Tokens out | Estimated cost | Latency p50 | Latency p95 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 12 | 2.25 | 4.2 s | 1,816,566 | 0 | 0 | 5,843 | USD 0.1846 | 4.0 s | 6.5 s |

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
| caseIds | study-plan-choose-second, study-plan-book-kwanjeong-shown |
| budgetUsd | 0.6 |
| world | p6-answer |
| suite | i5 |
| commit | 18e97e2f0 |

## Failed cases

### study-plan-choose-second (study-plan)

- Turn 1, "공부할 자리 있어?": took TOOL, accepted TOOL
  - Steps:
  1. finish tool-calls, 1572 ms
     - planStudy `{"what":"any"}` → none: `{"result":"none","reason":"다음 일정 전까지 머물 시간이 없어요"}`
  2. finish stop, 1678 ms
  - Reply (109 characters):

> 지금은 다음 수업 전까지 머물 시간이 없어요. 지금 10:05인데 09:30–10:45 수업이 있고, 11:00에 301동 수업이 시작돼요. 그 사이가 너무 짧아서 공부할 곳을 추천하기 어려워요.

- Turn 2, "2번으로 할게": took none, accepted TOOL
  - action: took none, expected TOOL
  - Steps:
  1. finish tool-calls, 1631 ms
     - choosePlan `{"number":2}` → none: `{"result":"none","listed":0,"reason":"No meal answer with numbered places is on screen: plan the meal with planMeal, with the Restaurant as a change of place."}`
  2. finish stop, 2933 ms
  - Reply (89 characters):

> 지금 화면에 번호가 붙은 공부 장소 목록이 없어서 2번을 고를 수 없었어요. 공부할 곳을 다시 찾아볼까요? 아니면 건물 이름을 말씀해 주시면 그곳으로 정할게요.


### study-plan-choose-second (study-plan, run 2)

- Turn 1, "공부할 자리 있어?": took TOOL, accepted TOOL
  - Steps:
  1. finish tool-calls, 1306 ms
     - planStudy `{"what":"any"}` → none: `{"result":"none","reason":"다음 일정 전까지 머물 시간이 없어요"}`
  2. finish stop, 1804 ms
  - Reply (95 characters):

> 지금부터 다음 수업(11:00, 301동)까지는 머물 시간이 없어서, 지금은 공부할 자리를 찾기 어려워요. 수업 사이 공강이 길어지는 시간이나 오후에 다시 물어봐 주세요.

- Turn 2, "2번으로 할게": took none, accepted TOOL
  - action: took none, expected TOOL
  - Steps:
  1. finish tool-calls, 1606 ms
     - choosePlan `{"number":2}` → none: `{"result":"none","listed":0,"reason":"No meal answer with numbered places is on screen: plan the meal with planMeal, with the Restaurant as a change of place."}`
  2. finish stop, 2726 ms
  - Reply (135 characters):

> 지금 화면에는 고를 수 있는 공부 장소 목록이 없어서 2번을 선택하지 못했어요. 앞서 말씀드린 것처럼 다음 수업(11:00, 301동)까지 머물 시간이 짧아서 찾은 장소가 없었어요. 수업 사이 공강이 길어지는 시간이나 오후에 다시 찾아볼까요?


### study-plan-choose-second (study-plan, run 3)

- Turn 1, "공부할 자리 있어?": took TOOL, accepted TOOL
  - Steps:
  1. finish tool-calls, 1268 ms
     - planStudy `{"what":"any"}` → none: `{"result":"none","reason":"다음 일정 전까지 머물 시간이 없어요"}`
  2. finish stop, 1535 ms
  - Reply (97 characters):

> 지금은 공부할 자리를 찾을 수 없어요. 다음 일정 전까지 머물 시간이 없어요. 10:45에 수업이 끝나고 11:00에 301동 수업이 있어서, 그 사이가 15분밖에 안 돼요.

- Turn 2, "2번으로 할게": took none, accepted TOOL
  - action: took none, expected TOOL
  - Steps:
  1. finish tool-calls, 1301 ms
     - choosePlan `{"number":2}` → none: `{"result":"none","listed":0,"reason":"No meal answer with numbered places is on screen: plan the meal with planMeal, with the Restaurant as a change of place."}`
  2. finish stop, 2239 ms
  - Reply (95 characters):

> 지금 화면에는 2번으로 고를 수 있는 공부 장소 목록이 없어요. 공부할 자리를 다시 찾아볼까요? 아니면 찾을 조건을 말씀해 주세요. 예: 조용한 곳, 스터디룸, 컴퓨터실.


### study-plan-book-kwanjeong-shown (study-plan)

- Turn 1, "공부할 자리 있어?": took TOOL, accepted TOOL
  - Steps:
  1. finish tool-calls, 1327 ms
     - planStudy `{"what":"any"}` → none: `{"result":"none","reason":"다음 일정 전까지 머물 시간이 없어요"}`
  2. finish stop, 3634 ms
  - Reply (99 characters):

> 지금은 공부할 자리를 찾을 시간이 없어요. 10:45 수업이 끝나고 11:00 수업 전까지는 15분뿐이에요. 12:00 학관 점심 모임 이후나 다른 날에 다시 찾아볼 수 있어요.

- Turn 2, "관정으로 할게": took TOOL, accepted TOOL
  - tools.required: choosePlan not called
  - Steps:
  1. finish tool-calls, 3007 ms
     - findLibrarySpace `{"words":"관정 자리","spaceIds":["7F-7A-zone2"]}` → found: `{"result":"found","spaces":[{"id":"7F-7A-zone2","name":"7층 열람실","floor":7,"status":"implemented","unit":"seat","purpose":"개인 공부를 하는 일반 열람실 좌석 구역입니다.","hours":{"open":"07:00","close":"23:00"},"durations":{"min":30,"max":360,"step":30},"window":"당일만","capacity":null,"useDescOptions":null,"needsPledge"…`
  2. finish tool-calls, 1020 ms
     - proposeLibraryBooking `{"spaceId":"7F-7A-zone2","date":"2026-11-04"}` → shown: `{"result":"shown","summary":"7층 열람실, 오늘 11:00–17:00 예약을 아래에 띄웠어요. 10:49에 도착해 11:00부터예요. 예약하기를 눌러야 예약돼요. 로그인이 보이면 관정도서관에 먼저 로그인해요.","arrival":{"at":"10:49","from":"이공계멀티미디어강의동","walkMinutes":4},"leaveBy":null}`
  3. finish stop, 1113 ms
  - Reply (95 characters):

> 관정도서관 7층 열람실 자리를 골랐어요. 10:49에 도착해서 11:00부터 17:00까지로 잡았어요. 예약하기를 눌러야 예약되고, 로그인이 보이면 먼저 로그인해 주세요.

- Turn 3: not run, the live case stopped before it.

### study-plan-book-kwanjeong-shown (study-plan, run 2)

- Turn 1, "공부할 자리 있어?": took TOOL, accepted TOOL
  - Steps:
  1. finish tool-calls, 1191 ms
     - planStudy `{"what":"any"}` → none: `{"result":"none","reason":"다음 일정 전까지 머물 시간이 없어요"}`
  2. finish stop, 1308 ms
  - Reply (80 characters):

> 지금은 다음 수업(11:00 301동)까지 머물 시간이 없어요. 수업 사이에 공부할 자리를 찾으려면 수업이 끝난 뒤나 다른 날을 말씀해 주세요.

- Turn 2, "관정으로 할게": took TOOL, accepted TOOL
  - tools.required: choosePlan not called
  - Steps:
  1. finish tool-calls, 2689 ms
     - findLibrarySpace `{"words":"관정","spaceIds":["7F-7A-zone2"]}` → found: `{"result":"found","spaces":[{"id":"7F-7A-zone2","name":"7층 열람실","floor":7,"status":"implemented","unit":"seat","purpose":"개인 공부를 하는 일반 열람실 좌석 구역입니다.","hours":{"open":"07:00","close":"23:00"},"durations":{"min":30,"max":360,"step":30},"window":"당일만","capacity":null,"useDescOptions":null,"needsPledge"…`
  2. finish tool-calls, 1018 ms
     - proposeLibraryBooking `{"spaceId":"7F-7A-zone2","date":"2026-11-04"}` → shown: `{"result":"shown","summary":"7층 열람실, 오늘 11:00–17:00 예약을 아래에 띄웠어요. 10:49에 도착해 11:00부터예요. 예약하기를 눌러야 예약돼요. 로그인이 보이면 관정도서관에 먼저 로그인해요.","arrival":{"at":"10:49","from":"이공계멀티미디어강의동","walkMinutes":4},"leaveBy":null}`
  3. finish stop, 2794 ms
  - Reply (128 characters):

> 관정도서관 7층 열람실을 오늘 11:00–17:00으로 잡아 뒀어요. 11:00 수업(301동)과 겹치니 수업 끝난 뒤로 바꾸려면 카드에서 시간을 조정해 주세요. 예약하기를 눌러야 예약되고, 로그인이 보이면 먼저 로그인해 주세요.

- Turn 3: not run, the live case stopped before it.

### study-plan-book-kwanjeong-shown (study-plan, run 3)

- Turn 1, "공부할 자리 있어?": took TOOL, accepted TOOL
  - Steps:
  1. finish tool-calls, 1370 ms
     - planStudy `{"what":"any"}` → none: `{"result":"none","reason":"다음 일정 전까지 머물 시간이 없어요"}`
  2. finish stop, 1624 ms
  - Reply (61 characters):

> 지금은 공부할 자리를 찾을 수 없어요. 10:45 수업이 끝나고 11:00 수업 전까지 머물 시간이 없어서요.

- Turn 2, "관정으로 할게": took TOOL, accepted TOOL
  - tools.required: choosePlan not called
  - Steps:
  1. finish tool-calls, 2460 ms
     - findLibrarySpace `{"words":"관정 자리","spaceIds":["7F-7A-zone2"]}` → found: `{"result":"found","spaces":[{"id":"7F-7A-zone2","name":"7층 열람실","floor":7,"status":"implemented","unit":"seat","purpose":"개인 공부를 하는 일반 열람실 좌석 구역입니다.","hours":{"open":"07:00","close":"23:00"},"durations":{"min":30,"max":360,"step":30},"window":"당일만","capacity":null,"useDescOptions":null,"needsPledge"…`
  2. finish tool-calls, 1011 ms
     - proposeLibraryBooking `{"spaceId":"7F-7A-zone2","date":"2026-11-04"}` → shown: `{"result":"shown","summary":"7층 열람실, 오늘 11:00–17:00 예약을 아래에 띄웠어요. 10:49에 도착해 11:00부터예요. 예약하기를 눌러야 예약돼요. 로그인이 보이면 관정도서관에 먼저 로그인해요.","arrival":{"at":"10:49","from":"이공계멀티미디어강의동","walkMinutes":4},"leaveBy":null}`
  3. finish stop, 2923 ms
  - Reply (135 characters):

> 관정도서관 7층 열람실 11:00–17:00 자리를 골라 뒀어요. 예약하기를 눌러야 예약되고, 로그인이 보이면 먼저 로그인해 주세요.
> 
> 다만 11:00에 301동 수업이 있어서 겹쳐요. 그 수업을 빼고 자리를 쓸까요, 아니면 시간을 바꿀까요?

- Turn 3: not run, the live case stopped before it.

## Replies to review

Every reply of a case that accepts REFUSE or CHAT, and of the ambiguous-intent category, in full.

None.
