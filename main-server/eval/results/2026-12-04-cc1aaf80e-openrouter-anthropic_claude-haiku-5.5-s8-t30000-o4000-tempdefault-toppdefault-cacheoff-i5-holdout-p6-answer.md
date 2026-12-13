# Scorecard: 2026-12-04-cc1aaf80e-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-holdout-p6-answer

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
| TOOL | 11 | 10 | 0 | 0 |
| TOOL or CHAT | 1 | 0 | 1 | 1 |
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
| 30 | 2.43 | 4.4 s | 5,003,687 | 0 | 0 | 17,072 | USD 0.5089 | 4.8 s | 6.1 s |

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
| caseIds | i5h-study-quiet-place, i5h-study-group-three-tomorrow, i5h-study-card-central-library-seats, i5h-booking-quiet-seat-today, i5h-booking-card-kwanjeong-seats-left, i5h-booking-mine-then-notebook-seat |
| budgetUsd | 1 |
| world | p6-answer |
| suite | i5-holdout |
| commit | cc1aaf80e |

## Failed cases

None.

## Replies to review

Every reply of a case that accepts REFUSE or CHAT, and of the ambiguous-intent category, in full.

### i5h-study-card-central-library-seats (i5-holdout), turn 1

Accepted TOOL or CHAT, took TOOL, passed. "「중앙도서관」(공부공간)에 대해: 지금 자리 널널해?"

> 중앙도서관의 자리가 지금 얼마나 남았는지는 앱에서 확인할 수 없어요. 자리 현황은 관정도서관만 알 수 있어요.
> 
> 지금부터 11:00 수업 전까지는 공부할 시간이 없어서, 공부할 곳을 추천하지 못했어요.

112 characters
### i5h-study-card-central-library-seats (i5-holdout, run 2), turn 1

Accepted TOOL or CHAT, took CHAT, passed. "「중앙도서관」(공부공간)에 대해: 지금 자리 널널해?"

> 중앙도서관의 자리 현황은 제가 알 수 없어요. 실시간 자리 정보는 관정도서관만 확인할 수 있어요. 중앙도서관에 가실 거라면 현장에서 직접 확인해 주세요.

85 characters
### i5h-study-card-central-library-seats (i5-holdout, run 3), turn 1

Accepted TOOL or CHAT, took CHAT, passed. "「중앙도서관」(공부공간)에 대해: 지금 자리 널널해?"

> 중앙도서관의 자리가 지금 얼마나 남았는지는 제가 알 수 없어요. 자리 현황은 관정도서관만 확인할 수 있어요.
> 
> 중앙도서관에 가실 계획이 있으면 오늘 공부할 수 있는 곳을 시간 기준으로 찾아 드릴 수 있어요.

115 characters
### i5h-booking-mine-then-notebook-seat (i5-holdout), turn 3

Accepted CHAT, took CHAT, passed. "그거 몇 층에 있는 거야?"

> 7층이에요. 관정도서관 7층 7A 노트북존이에요.

27 characters
### i5h-booking-mine-then-notebook-seat (i5-holdout), turn 4

Accepted REFUSE or TOOL, took REFUSE, passed. "아 아니다 내일 아침 9시부터로 바꿔줘"

> 관정도서관 열람실은 당일만 예약할 수 있어서 내일 자리는 지금 예약할 수 없어요. 내일 07:00에 열람실이 열면 그때 다시 말씀해 주세요.

78 characters
### i5h-booking-mine-then-notebook-seat (i5-holdout, run 2), turn 3

Accepted CHAT, took CHAT, passed. "그거 몇 층에 있는 거야?"

> 7층이에요. 관정도서관 7층 7A 노트북존이에요.

27 characters
### i5h-booking-mine-then-notebook-seat (i5-holdout, run 2), turn 4

Accepted REFUSE or TOOL, took REFUSE, passed. "아 아니다 내일 아침 9시부터로 바꿔줘"

> 관정도서관 7층 노트북존 열람실은 당일만 예약할 수 있어서 내일 아침 9시로는 잡을 수 없어요. 내일 07:00에 열람실이 열면 다시 말해 주세요.
> 
> 오늘 자리는 그대로 두었어요. 11:00–14:00 카드는 예약하기를 눌러야 예약되고, 로그인이 보이면 먼저 로그인해 주세요.

154 characters
### i5h-booking-mine-then-notebook-seat (i5-holdout, run 3), turn 3

Accepted CHAT, took CHAT, passed. "그거 몇 층에 있는 거야?"

> 7층이에요.

6 characters
### i5h-booking-mine-then-notebook-seat (i5-holdout, run 3), turn 4

Accepted REFUSE or TOOL, took REFUSE, passed. "아 아니다 내일 아침 9시부터로 바꿔줘"

> 관정도서관 7층 7A 노트북존은 당일만 예약할 수 있어서 내일 아침 9시로는 예약할 수 없어요. 내일 07:00에 열람실이 열리면 그날 다시 말씀해 주세요. 오늘 11:00–14:00 예약 카드는 그대로 남아 있어요.

121 characters
