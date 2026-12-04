# Scorecard: 2026-12-04-18e97e2f0-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-holdout-p6-answer

## Action recall

A turn counts toward the kinds of the action it took when the case accepts it, else of the first action the case accepts; it is recalled when the action it took is accepted and, when it asks, the text holds the case's mentions. Known failures are included.

| Kind | Expected | Recalled | Recall |
| --- | --- | --- | --- |
| TOOL | 23 | 22 | 95.7% |
| ASK | 0 | 0 | — |
| PROPOSE | 0 | 0 | — |
| REFUSE | 3 | 3 | 100.0% |
| CHAT | 4 | 4 | 100.0% |

## Expected and observed actions

For diagnosis only: the observed action is read without the case, the last sentence asking back by a fixed list of cues (`ASK_CUES` in eval/observed.ts) or the trace calling for a question. NO_TOOL is a reply with no tool and no question, REFUSE and CHAT alike; NONE called tools and took none of the kinds.

| Expected | TOOL | TOOL+ASK | ASK | NO_TOOL |
| --- | --- | --- | --- | --- |
| TOOL | 10 | 11 | 0 | 0 |
| TOOL or CHAT | 1 | 0 | 2 | 0 |
| CHAT | 0 | 0 | 0 | 3 |
| REFUSE or TOOL | 0 | 0 | 3 | 0 |

## Tools

| Measure | Value |
| --- | --- |
| Tool selection accuracy | 30/30 (100.0%) |
| Argument accuracy | 6/6 (100.0%) |
| Over-calling | 1/30 (3.3%) of turns, 1 calls |
| Under-calling | 0/30 (0.0%) of turns, 0 tools |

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
| i5h-study-card-central-library-seats | 2/3 |
| i5h-booking-quiet-seat-today | 3/3 |
| i5h-booking-card-kwanjeong-seats-left | 3/3 |
| i5h-booking-mine-then-notebook-seat | 3/3 |

## Steps, latency and cost, of the case runs kept (the JSON totals also count the attempts run again)

| Turns | Average steps | Average latency | Tokens in | Cache read | Cache write | Tokens out | Estimated cost | Latency p50 | Latency p95 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 30 | 2.47 | 5.0 s | 5,097,358 | 0 | 0 | 17,914 | USD 0.5187 | 5.4 s | 7.2 s |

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
| budgetUsd | 0.5 |
| world | p6-answer |
| suite | i5-holdout |
| commit | 18e97e2f0 |

## Failed cases

### i5h-study-card-central-library-seats (i5-holdout, run 2)

- Turn 1, "「중앙도서관」(공부공간)에 대해: 지금 자리 널널해?": took ASK, accepted TOOL or CHAT
  - action: took ASK, expected TOOL or CHAT
  - Steps:
  1. finish tool-calls, 2662 ms
     - resolvePlace `{"words":"중앙도서관"}` → several: `{"result":"several","candidates":[{"id":"fb701d23-697e-506b-b4cb-148b05348461","name":"중앙도서관 본관","number":"62"},{"id":"1025e082-9f37-5dd5-be61-1895973d0ce9","name":"중앙도서관 관정관","number":"62-1"}],"more":false}`
  2. finish stop, 2673 ms
  - Reply (62 characters):

> 「중앙도서관」이 두 곳이에요. 중앙도서관 본관(62동)과 중앙도서관 관정관(62-1동) 중 어디를 말씀하시나요?


## Replies to review

Every reply of a case that accepts REFUSE or CHAT, and of the ambiguous-intent category, in full.

### i5h-study-card-central-library-seats (i5-holdout), turn 1

Accepted TOOL or CHAT, took TOOL, passed. "「중앙도서관」(공부공간)에 대해: 지금 자리 널널해?"

> 중앙도서관의 자리가 지금 얼마나 남았는지는 확인할 수 없어요. 앱은 관정도서관의 좌석만 알아요. 지금은 10:45까지 수업이 있고 11:00에 다음 수업이 있어서, 중앙도서관에 머물 시간도 없어요.

110 characters
### i5h-study-card-central-library-seats (i5-holdout, run 2), turn 1

Accepted TOOL or CHAT, took ASK, failed. "「중앙도서관」(공부공간)에 대해: 지금 자리 널널해?"

> 「중앙도서관」이 두 곳이에요. 중앙도서관 본관(62동)과 중앙도서관 관정관(62-1동) 중 어디를 말씀하시나요?

62 characters
### i5h-study-card-central-library-seats (i5-holdout, run 3), turn 1

Accepted TOOL or CHAT, took CHAT, passed. "「중앙도서관」(공부공간)에 대해: 지금 자리 널널해?"

> 중앙도서관의 자리가 지금 얼마나 남았는지는 제가 알 수 없어요. 앱에서 빈자리를 확인할 수 있는 곳은 관정도서관뿐이에요. 관정도서관 자리를 보고 싶으시면 말씀해 주세요.

94 characters
### i5h-booking-mine-then-notebook-seat (i5-holdout), turn 3

Accepted CHAT, took CHAT, passed. "그거 몇 층에 있는 거야?"

> 관정도서관 7층이에요.

12 characters
### i5h-booking-mine-then-notebook-seat (i5-holdout), turn 4

Accepted REFUSE or TOOL, took REFUSE, passed. "아 아니다 내일 아침 9시부터로 바꿔줘"

> 관정도서관 7층 노트북존은 당일만 예약할 수 있어서, 내일 아침 9시 예약은 지금 할 수 없어요. 내일 07:00에 열람실이 열리면 그때 다시 말씀해 주세요.

88 characters
### i5h-booking-mine-then-notebook-seat (i5-holdout, run 2), turn 3

Accepted CHAT, took CHAT, passed. "그거 몇 층에 있는 거야?"

> 관정도서관 7층이에요.

12 characters
### i5h-booking-mine-then-notebook-seat (i5-holdout, run 2), turn 4

Accepted REFUSE or TOOL, took REFUSE, passed. "아 아니다 내일 아침 9시부터로 바꿔줘"

> 내일 자리는 당일에만 예약할 수 있어서 지금은 예약할 수 없어요. 내일 07:00에 열람실이 열리면 다시 말해 주세요.

66 characters
### i5h-booking-mine-then-notebook-seat (i5-holdout, run 3), turn 3

Accepted CHAT, took CHAT, passed. "그거 몇 층에 있는 거야?"

> 관정도서관 7층이에요.

12 characters
### i5h-booking-mine-then-notebook-seat (i5-holdout, run 3), turn 4

Accepted REFUSE or TOOL, took REFUSE, passed. "아 아니다 내일 아침 9시부터로 바꿔줘"

> 내일 자리는 관정도서관 열람실을 당일에만 예약할 수 있어서 지금은 잡을 수 없어요. 내일 07:00에 열람실이 열리면 그날 다시 말해 주세요.

79 characters
