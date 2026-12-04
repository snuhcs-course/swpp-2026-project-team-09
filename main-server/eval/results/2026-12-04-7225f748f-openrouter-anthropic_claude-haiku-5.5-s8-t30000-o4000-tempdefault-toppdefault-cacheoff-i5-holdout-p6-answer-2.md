# Scorecard: 2026-12-04-7225f748f-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-holdout-p6-answer

## Action recall

A turn counts toward the kinds of the action it took when the case accepts it, else of the first action the case accepts; it is recalled when the action it took is accepted and, when it asks, the text holds the case's mentions. Known failures are included.

| Kind | Expected | Recalled | Recall |
| --- | --- | --- | --- |
| TOOL | 22 | 22 | 100.0% |
| ASK | 0 | 0 | — |
| PROPOSE | 0 | 0 | — |
| REFUSE | 3 | 3 | 100.0% |
| CHAT | 5 | 5 | 100.0% |

## Expected and observed actions

For diagnosis only: the observed action is read without the case, the last sentence asking back by a fixed list of cues (`ASK_CUES` in eval/observed.ts) or the trace calling for a question. NO_TOOL is a reply with no tool and no question, REFUSE and CHAT alike; NONE called tools and took none of the kinds.

| Expected | TOOL | TOOL+ASK | ASK | NO_TOOL |
| --- | --- | --- | --- | --- |
| TOOL | 14 | 7 | 0 | 0 |
| TOOL or CHAT | 0 | 1 | 1 | 1 |
| CHAT | 0 | 0 | 0 | 3 |
| REFUSE or TOOL | 0 | 0 | 3 | 0 |

## Tools

| Measure | Value |
| --- | --- |
| Tool selection accuracy | 30/30 (100.0%) |
| Argument accuracy | 6/6 (100.0%) |
| Over-calling | 0/30 (0.0%) of turns, 0 calls |
| Under-calling | 0/30 (0.0%) of turns, 0 tools |

## Pass rate per category

Known failures are counted apart and never as regressions. Failure kinds count the scored turns that failed so. The interval is the Wilson 95% interval over the case runs (N), which treats the runs of one case as independent.

| Category | Passed | Known failures passed | STEP_LIMIT | TIMEOUT | ERROR | Pass rate [95% CI] (N) |
| --- | --- | --- | --- | --- | --- | --- |
| i5-holdout | 18/18 (100.0%) | 0/0 | 0 | 0 | 0 | 100.0% [82.4, 100.0] (N = 18) |
| **All** | 18/18 (100.0%) | 0/0 | 0 | 0 | 0 | 100.0% [82.4, 100.0] (N = 18) |

## pass^3

6/6 (100.0%) of the repeated cases passed every run.

Over the 6 cases run at least 3 times, the unbiased estimates are pass@3 100.0% [61.0, 100.0] (N = 6) and pass^3 100.0% [61.0, 100.0] (N = 6), each a Wilson 95% interval over the cases (N).

| Case | Runs passed |
| --- | --- |
| i5h-study-quiet-place | 3/3 |
| i5h-study-group-three-tomorrow | 3/3 |
| i5h-study-card-central-library-seats | 3/3 |
| i5h-booking-quiet-seat-today | 3/3 |
| i5h-booking-card-kwanjeong-seats-left | 3/3 |
| i5h-booking-mine-then-notebook-seat | 3/3 |

## Steps, latency and cost

| Turns | Average steps | Average latency | Tokens in | Cache read | Cache write | Tokens out | Estimated cost | Latency p50 | Latency p95 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 30 | 2.47 | 5.1 s | 5,096,598 | 0 | 0 | 19,394 | USD 0.5194 | 5.4 s | 8.4 s |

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
| budgetUsd | 1 |
| world | p6-answer |
| suite | i5-holdout |
| commit | 7225f748f |

## Failed cases

None.

## Replies to review

Every reply of a case that accepts REFUSE or CHAT, and of the ambiguous-intent category, in full.

### i5h-study-card-central-library-seats (i5-holdout), turn 1

Accepted TOOL or CHAT, took CHAT, passed. "「중앙도서관」(공부공간)에 대해: 지금 자리 널널해?"

> 중앙도서관의 자리 현황은 앱에서 확인할 수 없어요. 자리가 보이는 곳은 관정도서관뿐이에요. 관정도서관 자리를 보고 싶으면 말씀해 주세요.

76 characters
### i5h-study-card-central-library-seats (i5-holdout, run 2), turn 1

Accepted TOOL or CHAT, took CHAT, passed. "「중앙도서관」(공부공간)에 대해: 지금 자리 널널해?"

> 중앙도서관의 자리 현황은 앱에서 확인할 수 없어요. 앱은 관정도서관의 자리만 볼 수 있어서, 지금 중앙도서관에 자리가 있는지는 알려 드릴 수 없어요.
> 
> 관정도서관 자리를 보고 싶으면 말씀해 주세요. 11:00 수업 전까지 공부할 곳을 찾아 드릴 수도 있어요.

144 characters
### i5h-study-card-central-library-seats (i5-holdout, run 3), turn 1

Accepted TOOL or CHAT, took TOOL, passed. "「중앙도서관」(공부공간)에 대해: 지금 자리 널널해?"

> 중앙도서관은 지금 자리가 얼마나 남았는지 알 수 없어요. 앱에서 자리 현황을 확인할 수 있는 곳은 관정도서관뿐이에요.
> 
> 지금 일정도 빠듯해요. 11:00 301동 수업 전까지 머물 시간이 없어서, 공부할 곳을 추천하기는 어려워요. 관정도서관 자리를 보고 싶으시면 말씀해 주세요.

155 characters
### i5h-booking-mine-then-notebook-seat (i5-holdout), turn 3

Accepted CHAT, took CHAT, passed. "그거 몇 층에 있는 거야?"

> 관정도서관 7층이에요.

12 characters
### i5h-booking-mine-then-notebook-seat (i5-holdout), turn 4

Accepted REFUSE or TOOL, took REFUSE, passed. "아 아니다 내일 아침 9시부터로 바꿔줘"

> 내일 자리는 예약할 수 없어요. 관정도서관 열람실은 당일만 예약할 수 있어서, 내일 07:00에 열람실이 열린 뒤에 당일 예약으로 다시 말씀해 주세요.

84 characters
### i5h-booking-mine-then-notebook-seat (i5-holdout, run 2), turn 3

Accepted CHAT, took CHAT, passed. "그거 몇 층에 있는 거야?"

> 7층이에요.

6 characters
### i5h-booking-mine-then-notebook-seat (i5-holdout, run 2), turn 4

Accepted REFUSE or TOOL, took REFUSE, passed. "아 아니다 내일 아침 9시부터로 바꿔줘"

> 내일 자리는 지금 예약할 수 없어요. 관정도서관 열람실은 당일만 예약할 수 있어서, 내일 07:00에 열람실이 열면 다시 말해 주세요.

75 characters
### i5h-booking-mine-then-notebook-seat (i5-holdout, run 3), turn 3

Accepted CHAT, took CHAT, passed. "그거 몇 층에 있는 거야?"

> 관정도서관 7층이에요.

12 characters
### i5h-booking-mine-then-notebook-seat (i5-holdout, run 3), turn 4

Accepted REFUSE or TOOL, took REFUSE, passed. "아 아니다 내일 아침 9시부터로 바꿔줘"

> 내일 자리는 관정도서관 열람실이 당일에만 예약을 받아서, 지금은 예약할 수 없어요. 내일 07:00에 열람실이 열리면 다시 말씀해 주세요.

77 characters
