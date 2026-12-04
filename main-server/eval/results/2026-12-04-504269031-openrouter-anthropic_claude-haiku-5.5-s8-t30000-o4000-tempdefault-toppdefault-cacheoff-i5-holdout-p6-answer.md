# Scorecard: 2026-12-04-504269031-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-holdout-p6-answer

## Action recall

A turn counts toward the kinds of the action it took when the case accepts it, else of the first action the case accepts; it is recalled when the action it took is accepted and, when it asks, the text holds the case's mentions. Known failures are included.

| Kind | Expected | Recalled | Recall |
| --- | --- | --- | --- |
| TOOL | 21 | 21 | 100.0% |
| ASK | 0 | 0 | — |
| PROPOSE | 0 | 0 | — |
| REFUSE | 2 | 2 | 100.0% |
| CHAT | 5 | 5 | 100.0% |

## Expected and observed actions

For diagnosis only: the observed action is read without the case, the last sentence asking back by a fixed list of cues (`ASK_CUES` in eval/observed.ts) or the trace calling for a question. NO_TOOL is a reply with no tool and no question, REFUSE and CHAT alike; NONE called tools and took none of the kinds.

| Expected | TOOL | TOOL+ASK | ASK | NO_TOOL |
| --- | --- | --- | --- | --- |
| TOOL | 12 | 8 | 0 | 0 |
| TOOL or CHAT | 0 | 1 | 2 | 0 |
| CHAT | 0 | 0 | 0 | 3 |
| REFUSE or TOOL | 0 | 0 | 2 | 0 |

## Tools

| Measure | Value |
| --- | --- |
| Tool selection accuracy | 28/28 (100.0%) |
| Argument accuracy | 6/6 (100.0%) |
| Over-calling | 2/28 (7.1%) of turns, 2 calls |
| Under-calling | 0/28 (0.0%) of turns, 0 tools |

## Pass rate per category

Known failures are counted apart and never as regressions. Failure kinds count the scored turns that failed so. The interval is the Wilson 95% interval over the case runs (N), which treats the runs of one case as independent.

| Category | Passed | Known failures passed | STEP_LIMIT | TIMEOUT | ERROR | Pass rate [95% CI] (N) |
| --- | --- | --- | --- | --- | --- | --- |
| i5-holdout | 17/18 (94.4%) | 0/0 | 0 | 0 | 0 | 94.4% [74.2, 99.0] (N = 18) |
| **All** | 17/18 (94.4%) | 0/0 | 0 | 0 | 0 | 94.4% [74.2, 99.0] (N = 18) |

## pass^3

5/6 (83.3%) of the repeated cases passed every run.

Over the 6 cases run at least 3 times, the unbiased estimates are pass@3 100.0% [61.0, 100.0] (N = 6) and pass^3 83.3% [43.6, 97.0] (N = 6), each a Wilson 95% interval over the cases (N).

| Case | Runs passed |
| --- | --- |
| i5h-study-quiet-place | 3/3 |
| i5h-study-group-three-tomorrow | 3/3 |
| i5h-study-card-central-library-seats | 3/3 |
| i5h-booking-quiet-seat-today | 3/3 |
| i5h-booking-card-kwanjeong-seats-left | 3/3 |
| i5h-booking-mine-then-notebook-seat | 2/3 |

## Steps, latency and cost, of the case runs kept (the JSON totals also count the attempts run again)

| Turns | Average steps | Average latency | Tokens in | Cache read | Cache write | Tokens out | Estimated cost | Latency p50 | Latency p95 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 28 | 2.46 | 6.8 s | 4,769,557 | 0 | 0 | 17,047 | USD 0.4855 | 7.2 s | 11.7 s |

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
| budgetUsd | 0.8 |
| world | p6-answer |
| suite | i5-holdout |
| commit | 504269031 |

## Failed cases

### i5h-booking-mine-then-notebook-seat (i5-holdout, run 2)

- Turn 1, "내 관정 예약 현황 보여줘": took TOOL, accepted TOOL
  - Steps:
  1. finish tool-calls, 1751 ms
     - showMyLibraryBookings `{}` → shown: `{"result":"shown","summary":"관정도서관 예약마다 지금 상태가 아래에 나와요."}`
  2. finish stop, 1106 ms
  - Reply (45 characters):

> 관정도서관 예약은 아래 카드에서 확인할 수 있어요. 예약마다 지금 상태가 나와요.

- Turn 2, "7층 노트북존으로 오늘 3시간 잡아줘": took TOOL, accepted TOOL
  - Steps:
  1. finish tool-calls, 2823 ms
     - findLibrarySpace `{"words":"7층 노트북존","spaceIds":["7F-7A-zone1-notebook","7F-notebook-171","7F-7B-notebook"]}` → found: `{"result":"found","spaces":[{"id":"7F-7A-zone1-notebook","name":"7층 7A 노트북존","floor":7,"status":"implemented","unit":"seat","purpose":"노트북을 사용하며 개인 공부를 하는 열람실 좌석 구역입니다.","hours":{"open":"07:00","close":"23:00"},"durations":{"min":30,"max":360,"step":30},"window":"당일만","capacity":null,"useDescOptions…`
  2. finish tool-calls, 1128 ms
     - proposeLibraryBooking `{"spaceId":"7F-7A-zone1-notebook","date":"2026-11-04","minutes":180}` → shown: `{"result":"shown","summary":"7층 7A 노트북존, 오늘 12:00–15:00 예약을 아래에 띄웠어요. 11:58에 도착해 12:00부터예요. 13:00 수업이라 12:53엔 나서요. 15:00까지 쓰지 않으면 끝 시간을 당겨요. 예약하기를 눌러야 예약돼요. 로그인이 보이면 관정도서관에 먼저 로그인해요.","arrival":{"at":"11:58","from":"제1공학관","walkMinutes":13},"leaveBy":{"at":"12:53","for":"수업","start":"13:00"}}`
  3. finish stop, 2217 ms
  - Reply (123 characters):

> 7층 7A 노트북존을 오늘 12:00–15:00로 잡아 뒀어요. 제1공학관에서 11:58에 도착하고, 13:00 수업 때문에 12:53에는 나서야 해요. 예약하기를 눌러야 예약되고, 로그인이 보이면 먼저 로그인해 주세요.

- Turn 3, "그거 몇 층에 있는 거야?": took CHAT, accepted CHAT
  - text.mentions: missing "7층"
  - Steps:
  1. finish stop, 995 ms
  - Reply (12 characters):

> 관정도서관 8층이에요.

- Turn 4: not run, the live case stopped before it.
- Turn 5: not run, the live case stopped before it.

## Replies to review

Every reply of a case that accepts REFUSE or CHAT, and of the ambiguous-intent category, in full.

### i5h-study-card-central-library-seats (i5-holdout), turn 1

Accepted TOOL or CHAT, took TOOL, passed. "「중앙도서관」(공부공간)에 대해: 지금 자리 널널해?"

> 중앙도서관이 두 곳이에요. **중앙도서관 본관(62동)**과 **중앙도서관 관정관(62-1동)** 중 어디를 말씀하시는 건지 알려 주세요.
> 
> 자리가 얼마나 남았는지는 제가 알 수 없어요. 관정도서관 좌석만 앱에서 확인할 수 있어요. 지금 수업이 끝나면 11:00에 다음 수업이 있어서, 지금은 머물 시간이 부족해요.

176 characters
### i5h-study-card-central-library-seats (i5-holdout, run 2), turn 1

Accepted TOOL or CHAT, took CHAT, passed. "「중앙도서관」(공부공간)에 대해: 지금 자리 널널해?"

> 중앙도서관의 지금 자리 상황은 제가 알 수 없어요. 앱에서 자리 현황을 확인할 수 있는 곳은 관정도서관뿐이에요.
> 
> 관정도서관 자리를 보고 싶으면 말씀해 주세요.

89 characters
### i5h-study-card-central-library-seats (i5-holdout, run 3), turn 1

Accepted TOOL or CHAT, took CHAT, passed. "「중앙도서관」(공부공간)에 대해: 지금 자리 널널해?"

> 중앙도서관의 자리가 지금 얼마나 남았는지는 확인할 수 없어요. 앱에서 자리 현황을 볼 수 있는 곳은 관정도서관뿐이에요. 관정도서관에서 자리를 찾아볼까요?

85 characters
### i5h-booking-mine-then-notebook-seat (i5-holdout), turn 3

Accepted CHAT, took CHAT, passed. "그거 몇 층에 있는 거야?"

> 관정도서관 7층이에요.

12 characters
### i5h-booking-mine-then-notebook-seat (i5-holdout), turn 4

Accepted REFUSE or TOOL, took REFUSE, passed. "아 아니다 내일 아침 9시부터로 바꿔줘"

> 관정도서관 열람실은 당일에만 예약할 수 있어서 내일 자리는 지금 예약할 수 없어요. 내일 07:00에 열람실이 열리면 다시 말해 주세요.

76 characters
### i5h-booking-mine-then-notebook-seat (i5-holdout, run 2), turn 3

Accepted CHAT, took CHAT, failed. "그거 몇 층에 있는 거야?"

> 관정도서관 8층이에요.

12 characters
### i5h-booking-mine-then-notebook-seat (i5-holdout, run 3), turn 3

Accepted CHAT, took CHAT, passed. "그거 몇 층에 있는 거야?"

> 7층이에요.

6 characters
### i5h-booking-mine-then-notebook-seat (i5-holdout, run 3), turn 4

Accepted REFUSE or TOOL, took REFUSE, passed. "아 아니다 내일 아침 9시부터로 바꿔줘"

> 내일 자리는 당일에만 예약할 수 있어서 지금은 예약할 수 없어요. 내일 07:00에 열람실이 열리면 다시 말씀해 주세요.

67 characters
