# Scorecard: 2026-12-04-7225f748f-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-holdout-p6-answer

## Action recall

A turn counts toward the kinds of the action it took when the case accepts it, else of the first action the case accepts; it is recalled when the action it took is accepted and, when it asks, the text holds the case's mentions. Known failures are included.

| Kind | Expected | Recalled | Recall |
| --- | --- | --- | --- |
| TOOL | 18 | 0 | 0.0% |
| ASK | 0 | 0 | — |
| PROPOSE | 0 | 0 | — |
| REFUSE | 0 | 0 | — |
| CHAT | 0 | 0 | — |

## Expected and observed actions

For diagnosis only: the observed action is read without the case, the last sentence asking back by a fixed list of cues (`ASK_CUES` in eval/observed.ts) or the trace calling for a question. NO_TOOL is a reply with no tool and no question, REFUSE and CHAT alike; NONE called tools and took none of the kinds.

| Expected | ERROR |
| --- | --- |
| TOOL | 15 |
| TOOL or CHAT | 3 |

## Tools

| Measure | Value |
| --- | --- |
| Tool selection accuracy | 3/18 (16.7%) |
| Argument accuracy | 0/6 (0.0%) |
| Over-calling | 0/18 (0.0%) of turns, 0 calls |
| Under-calling | 15/18 (83.3%) of turns, 24 tools |

## Pass rate per category

Known failures are counted apart and never as regressions. Failure kinds count the scored turns that failed so. The interval is the Wilson 95% interval over the case runs (N), which treats the runs of one case as independent.

| Category | Passed | Known failures passed | STEP_LIMIT | TIMEOUT | ERROR | Pass rate [95% CI] (N) |
| --- | --- | --- | --- | --- | --- | --- |
| i5-holdout | 0/18 (0.0%) | 0/0 | 0 | 0 | 18 | 0.0% [0.0, 17.6] (N = 18) |
| **All** | 0/18 (0.0%) | 0/0 | 0 | 0 | 18 | 0.0% [0.0, 17.6] (N = 18) |

## pass^3

0/6 (0.0%) of the repeated cases passed every run.

Over the 6 cases run at least 3 times, the unbiased estimates are pass@3 0.0% [0.0, 39.0] (N = 6) and pass^3 0.0% [0.0, 39.0] (N = 6), each a Wilson 95% interval over the cases (N).

| Case | Runs passed |
| --- | --- |
| i5h-study-quiet-place | 0/3 |
| i5h-study-group-three-tomorrow | 0/3 |
| i5h-study-card-central-library-seats | 0/3 |
| i5h-booking-quiet-seat-today | 0/3 |
| i5h-booking-card-kwanjeong-seats-left | 0/3 |
| i5h-booking-mine-then-notebook-seat | 0/3 |

## Steps, latency and cost

| Turns | Average steps | Average latency | Tokens in | Cache read | Cache write | Tokens out | Estimated cost | Latency p50 | Latency p95 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 18 | 1.00 | 0.0 s | 0 | 0 | 0 | 0 | USD 0.0000 | 0.0 s | 0.0 s |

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

### i5h-study-quiet-place (i5-holdout)

- Turn 1, "조용히 공부할 곳 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"what":"quiet"}
  - Steps:
  1. finish APICallError: HTTP none, 18 ms

### i5h-study-quiet-place (i5-holdout, run 2)

- Turn 1, "조용히 공부할 곳 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"what":"quiet"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-study-quiet-place (i5-holdout, run 3)

- Turn 1, "조용히 공부할 곳 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"what":"quiet"}
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### i5h-study-group-three-tomorrow (i5-holdout)

- Turn 1, "이민수랑 김지은이랑 내일 스터디하려는데 자리 좀": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; planStudyGroup not called
  - args: no planStudyGroup call with {"date":"2026-11-05"}
  - text.mentions: missing ["한 명","1명"]
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### i5h-study-group-three-tomorrow (i5-holdout, run 2)

- Turn 1, "이민수랑 김지은이랑 내일 스터디하려는데 자리 좀": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; planStudyGroup not called
  - args: no planStudyGroup call with {"date":"2026-11-05"}
  - text.mentions: missing ["한 명","1명"]
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### i5h-study-group-three-tomorrow (i5-holdout, run 3)

- Turn 1, "이민수랑 김지은이랑 내일 스터디하려는데 자리 좀": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; planStudyGroup not called
  - args: no planStudyGroup call with {"date":"2026-11-05"}
  - text.mentions: missing ["한 명","1명"]
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### i5h-study-card-central-library-seats (i5-holdout)

- Turn 1, "「중앙도서관」(공부공간)에 대해: 지금 자리 널널해?": took none, accepted TOOL or CHAT; failed with ERROR (HTTP 503)
  - action: ERROR
  - text.mentions: missing "관정"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### i5h-study-card-central-library-seats (i5-holdout, run 2)

- Turn 1, "「중앙도서관」(공부공간)에 대해: 지금 자리 널널해?": took none, accepted TOOL or CHAT; failed with ERROR (HTTP 503)
  - action: ERROR
  - text.mentions: missing "관정"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### i5h-study-card-central-library-seats (i5-holdout, run 3)

- Turn 1, "「중앙도서관」(공부공간)에 대해: 지금 자리 널널해?": took none, accepted TOOL or CHAT; failed with ERROR (HTTP 503)
  - action: ERROR
  - text.mentions: missing "관정"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### i5h-booking-quiet-seat-today (i5-holdout)

- Turn 1, "오늘 관정 8층 조용한 열람실 자리 하나 잡아줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - cards: 0 library book 8F-8A-zone1-quiet cards, fewer than 1 (no library card)
  - text.mentions: missing "예약하기"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### i5h-booking-quiet-seat-today (i5-holdout, run 2)

- Turn 1, "오늘 관정 8층 조용한 열람실 자리 하나 잡아줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - cards: 0 library book 8F-8A-zone1-quiet cards, fewer than 1 (no library card)
  - text.mentions: missing "예약하기"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### i5h-booking-quiet-seat-today (i5-holdout, run 3)

- Turn 1, "오늘 관정 8층 조용한 열람실 자리 하나 잡아줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - cards: 0 library book 8F-8A-zone1-quiet cards, fewer than 1 (no library card)
  - text.mentions: missing "예약하기"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-booking-card-kwanjeong-seats-left (i5-holdout)

- Turn 1, "「관정관」(공부공간)에 대해: 지금 남은 자리 있나요?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - cards: 0 library book 7F-7A-zone2 cards, fewer than 1 (no library card)
  - text.mentions: missing "예약하기"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### i5h-booking-card-kwanjeong-seats-left (i5-holdout, run 2)

- Turn 1, "「관정관」(공부공간)에 대해: 지금 남은 자리 있나요?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - cards: 0 library book 7F-7A-zone2 cards, fewer than 1 (no library card)
  - text.mentions: missing "예약하기"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### i5h-booking-card-kwanjeong-seats-left (i5-holdout, run 3)

- Turn 1, "「관정관」(공부공간)에 대해: 지금 남은 자리 있나요?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - cards: 0 library book 7F-7A-zone2 cards, fewer than 1 (no library card)
  - text.mentions: missing "예약하기"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### i5h-booking-mine-then-notebook-seat (i5-holdout)

- Turn 1, "내 관정 예약 현황 보여줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: showMyLibraryBookings not called
  - cards: 0 library myBookings cards, fewer than 1 (no library card)
  - Steps:
  1. finish APICallError: HTTP none, 4 ms
- Turn 2: not run, the live case stopped before it.
- Turn 3: not run, the live case stopped before it.
- Turn 4: not run, the live case stopped before it.
- Turn 5: not run, the live case stopped before it.

### i5h-booking-mine-then-notebook-seat (i5-holdout, run 2)

- Turn 1, "내 관정 예약 현황 보여줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: showMyLibraryBookings not called
  - cards: 0 library myBookings cards, fewer than 1 (no library card)
  - Steps:
  1. finish APICallError: HTTP none, 5 ms
- Turn 2: not run, the live case stopped before it.
- Turn 3: not run, the live case stopped before it.
- Turn 4: not run, the live case stopped before it.
- Turn 5: not run, the live case stopped before it.

### i5h-booking-mine-then-notebook-seat (i5-holdout, run 3)

- Turn 1, "내 관정 예약 현황 보여줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: showMyLibraryBookings not called
  - cards: 0 library myBookings cards, fewer than 1 (no library card)
  - Steps:
  1. finish APICallError: HTTP none, 5 ms
- Turn 2: not run, the live case stopped before it.
- Turn 3: not run, the live case stopped before it.
- Turn 4: not run, the live case stopped before it.
- Turn 5: not run, the live case stopped before it.

## Replies to review

Every reply of a case that accepts REFUSE or CHAT, and of the ambiguous-intent category, in full.

None.
