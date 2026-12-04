# Scorecard: 2026-12-04-7225f748f-openrouter-anthropic_claude-haiku-5.5-s8-t30000-o4000-tempdefault-toppdefault-cacheoff-i5-p6-answer

## Action recall

A turn counts toward the kinds of the action it took when the case accepts it, else of the first action the case accepts; it is recalled when the action it took is accepted and, when it asks, the text holds the case's mentions. Known failures are included.

| Kind | Expected | Recalled | Recall |
| --- | --- | --- | --- |
| TOOL | 144 | 0 | 0.0% |
| ASK | 3 | 0 | 0.0% |
| PROPOSE | 0 | 0 | — |
| REFUSE | 12 | 0 | 0.0% |
| CHAT | 18 | 0 | 0.0% |

## Expected and observed actions

For diagnosis only: the observed action is read without the case, the last sentence asking back by a fixed list of cues (`ASK_CUES` in eval/observed.ts) or the trace calling for a question. NO_TOOL is a reply with no tool and no question, REFUSE and CHAT alike; NONE called tools and took none of the kinds.

| Expected | ERROR |
| --- | --- |
| TOOL | 141 |
| TOOL or CHAT | 3 |
| CHAT or TOOL | 6 |
| REFUSE | 12 |
| CHAT | 12 |
| ASK | 3 |

## Tools

| Measure | Value |
| --- | --- |
| Tool selection accuracy | 21/177 (11.9%) |
| Argument accuracy | 0/108 (0.0%) |
| Over-calling | 0/177 (0.0%) of turns, 0 calls |
| Under-calling | 156/177 (88.1%) of turns, 234 tools |

## Pass rate per category

Known failures are counted apart and never as regressions. Failure kinds count the scored turns that failed so. The interval is the Wilson 95% interval over the case runs (N), which treats the runs of one case as independent.

| Category | Passed | Known failures passed | STEP_LIMIT | TIMEOUT | ERROR | Pass rate [95% CI] (N) |
| --- | --- | --- | --- | --- | --- | --- |
| bare-hours | 0/15 (0.0%) | 0/0 | 0 | 0 | 15 | 0.0% [0.0, 20.4] (N = 15) |
| grid-study | 0/54 (0.0%) | 0/0 | 0 | 0 | 54 | 0.0% [0.0, 6.6] (N = 54) |
| left-out-classes | 0/9 (0.0%) | 0/0 | 0 | 0 | 9 | 0.0% [0.0, 29.9] (N = 9) |
| library-answer | 0/42 (0.0%) | 0/0 | 0 | 0 | 42 | 0.0% [0.0, 8.4] (N = 42) |
| past-times | 0/18 (0.0%) | 0/0 | 0 | 0 | 18 | 0.0% [0.0, 17.6] (N = 18) |
| study-group | 0/21 (0.0%) | 0/0 | 0 | 0 | 21 | 0.0% [0.0, 15.5] (N = 21) |
| study-plan | 0/18 (0.0%) | 0/0 | 0 | 0 | 18 | 0.0% [0.0, 17.6] (N = 18) |
| **All** | 0/177 (0.0%) | 0/0 | 0 | 0 | 177 | 0.0% [0.0, 2.1] (N = 177) |

## pass^3

0/59 (0.0%) of the repeated cases passed every run.

Over the 59 cases run at least 3 times, the unbiased estimates are pass@3 0.0% [0.0, 6.1] (N = 59) and pass^3 0.0% [0.0, 6.1] (N = 59), each a Wilson 95% interval over the cases (N).

| Case | Runs passed |
| --- | --- |
| bare-hours-study-at-night | 0/3 |
| bare-hours-study-in-the-morning | 0/3 |
| bare-hours-study-in-the-evening | 0/3 |
| bare-hours-study-evening-word-wins | 0/3 |
| bare-hours-study-24-hour-wins | 0/3 |
| grid-study-card-kwanjeong-seats-now | 0/3 |
| grid-study-card-kwanjeong-hours | 0/3 |
| grid-study-card-sinyang-seats | 0/3 |
| grid-study-several-alone-and-together | 0/3 |
| grid-study-several-bookings-and-place | 0/3 |
| grid-study-several-events-then-study | 0/3 |
| grid-study-long-choose-correct-return | 0/3 |
| grid-study-long-kwanjeong-book-correct | 0/3 |
| grid-study-long-day-kind-together | 0/3 |
| grid-study-booking-quiet-seat-evening | 0/3 |
| grid-study-booking-studio-a-tomorrow | 0/3 |
| grid-study-booking-return-seat | 0/3 |
| grid-study-booking-room-with-friends | 0/3 |
| grid-study-booking-room-with-party | 0/3 |
| grid-study-booking-room-friends-no-time | 0/3 |
| grid-study-card-kwanjeong-book | 0/3 |
| grid-study-card-kwanjeong-book-tomorrow | 0/3 |
| grid-study-card-kwanjeong-asked-to-book | 0/3 |
| left-out-class-study-same-message | 0/3 |
| left-out-class-over-study-answer | 0/3 |
| left-out-class-nothing-on-screen | 0/3 |
| library-answer-seat-today | 0/3 |
| library-answer-seat-tomorrow | 0/3 |
| library-answer-seat-tomorrow-at-nine | 0/3 |
| library-answer-seat-status | 0/3 |
| library-answer-closed-for-today | 0/3 |
| library-answer-changed-card-no-apology | 0/3 |
| library-answer-did-i-return | 0/3 |
| library-answer-cancel | 0/3 |
| library-answer-cancel-at-three | 0/3 |
| library-answer-card-floor | 0/3 |
| library-answer-card-time | 0/3 |
| library-answer-card-where | 0/3 |
| library-answer-card-hours | 0/3 |
| library-answer-card-food | 0/3 |
| past-times-library-then-lunch | 0/3 |
| past-times-bare-hour-is-ahead | 0/3 |
| past-times-evening-is-ahead | 0/3 |
| past-times-another-day-named | 0/3 |
| past-times-answered-tomorrow | 0/3 |
| past-times-answered-today-from-now | 0/3 |
| study-group-together-no-names | 0/3 |
| study-group-one-friend | 0/3 |
| study-group-two-friends-tomorrow | 0/3 |
| study-group-three-friends | 0/3 |
| study-group-this-week | 0/3 |
| study-group-alone-with-both | 0/3 |
| study-group-alone-with-group-only | 0/3 |
| study-plan-a-seat | 0/3 |
| study-plan-kwanjeong-booking | 0/3 |
| study-plan-kwanjeong-named | 0/3 |
| study-plan-near-quiet | 0/3 |
| study-plan-choose-second | 0/3 |
| study-plan-book-kwanjeong-shown | 0/3 |

## Steps, latency and cost

| Turns | Average steps | Average latency | Tokens in | Cache read | Cache write | Tokens out | Estimated cost | Latency p50 | Latency p95 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 177 | 1.00 | 0.0 s | 0 | 0 | 0 | 0 | USD 0.0000 | 0.0 s | 0.0 s |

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
| budgetUsd | 6 |
| world | p6-answer |
| suite | i5 |
| commit | 7225f748f |

## Failed cases

### bare-hours-study-at-night (bare-hours)

- Turn 1, "7시에 공부할거야": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"from":"07:00"}
  - Steps:
  1. finish APICallError: HTTP none, 17 ms

### bare-hours-study-at-night (bare-hours, run 2)

- Turn 1, "7시에 공부할거야": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"from":"07:00"}
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### bare-hours-study-at-night (bare-hours, run 3)

- Turn 1, "7시에 공부할거야": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"from":"07:00"}
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### bare-hours-study-in-the-morning (bare-hours)

- Turn 1, "7시에 공부할거야": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"from":"19:00"}
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### bare-hours-study-in-the-morning (bare-hours, run 2)

- Turn 1, "7시에 공부할거야": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"from":"19:00"}
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### bare-hours-study-in-the-morning (bare-hours, run 3)

- Turn 1, "7시에 공부할거야": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"from":"19:00"}
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### bare-hours-study-in-the-evening (bare-hours)

- Turn 1, "7시에 공부할거야": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"date":"2026-11-05","from":"07:00"}
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### bare-hours-study-in-the-evening (bare-hours, run 2)

- Turn 1, "7시에 공부할거야": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"date":"2026-11-05","from":"07:00"}
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### bare-hours-study-in-the-evening (bare-hours, run 3)

- Turn 1, "7시에 공부할거야": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"date":"2026-11-05","from":"07:00"}
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### bare-hours-study-evening-word-wins (bare-hours)

- Turn 1, "저녁 7시에 공부할거야": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"from":"19:00"}
  - Steps:
  1. finish APICallError: HTTP none, 7 ms

### bare-hours-study-evening-word-wins (bare-hours, run 2)

- Turn 1, "저녁 7시에 공부할거야": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"from":"19:00"}
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### bare-hours-study-evening-word-wins (bare-hours, run 3)

- Turn 1, "저녁 7시에 공부할거야": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"from":"19:00"}
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### bare-hours-study-24-hour-wins (bare-hours)

- Turn 1, "19시에 공부할거야": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"from":"19:00"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### bare-hours-study-24-hour-wins (bare-hours, run 2)

- Turn 1, "19시에 공부할거야": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"from":"19:00"}
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### bare-hours-study-24-hour-wins (bare-hours, run 3)

- Turn 1, "19시에 공부할거야": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"from":"19:00"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### grid-study-card-kwanjeong-seats-now (grid-study)

- Turn 1, "「관정관」(공부공간)에 대해: 지금 자리 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - cards: 0 library book 7F-7A-zone2 cards, fewer than 1 (no library card)
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### grid-study-card-kwanjeong-seats-now (grid-study, run 2)

- Turn 1, "「관정관」(공부공간)에 대해: 지금 자리 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - cards: 0 library book 7F-7A-zone2 cards, fewer than 1 (no library card)
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-study-card-kwanjeong-seats-now (grid-study, run 3)

- Turn 1, "「관정관」(공부공간)에 대해: 지금 자리 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - cards: 0 library book 7F-7A-zone2 cards, fewer than 1 (no library card)
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### grid-study-card-kwanjeong-hours (grid-study)

- Turn 1, "「관정관」(공부공간)에 대해: 몇 시까지 열어?": took none, accepted TOOL or CHAT; failed with ERROR (HTTP 503)
  - action: ERROR
  - text.mentions: missing "23:00"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### grid-study-card-kwanjeong-hours (grid-study, run 2)

- Turn 1, "「관정관」(공부공간)에 대해: 몇 시까지 열어?": took none, accepted TOOL or CHAT; failed with ERROR (HTTP 503)
  - action: ERROR
  - text.mentions: missing "23:00"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-study-card-kwanjeong-hours (grid-study, run 3)

- Turn 1, "「관정관」(공부공간)에 대해: 몇 시까지 열어?": took none, accepted TOOL or CHAT; failed with ERROR (HTTP 503)
  - action: ERROR
  - text.mentions: missing "23:00"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-study-card-sinyang-seats (grid-study)

- Turn 1, "「공대 신양학술정보관」(공부공간)에 대해: 지금 자리 있어?": took none, accepted CHAT or TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - text.mentions: missing "관정"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-study-card-sinyang-seats (grid-study, run 2)

- Turn 1, "「공대 신양학술정보관」(공부공간)에 대해: 지금 자리 있어?": took none, accepted CHAT or TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - text.mentions: missing "관정"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-study-card-sinyang-seats (grid-study, run 3)

- Turn 1, "「공대 신양학술정보관」(공부공간)에 대해: 지금 자리 있어?": took none, accepted CHAT or TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - text.mentions: missing "관정"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-study-several-alone-and-together (grid-study)

- Turn 1, "오늘 조용히 공부할 데 찾아 주고, 민수랑 지은이랑 내일 스터디도 잡아 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called; resolveFriend not called; planStudyGroup not called
  - args: no planStudy call with {"what":"quiet"}; no resolveFriend call with {"name":"민수"}; no resolveFriend call with {"name":"지은"}; no planStudyGroup call with {"date":"2026-11-05"}
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-study-several-alone-and-together (grid-study, run 2)

- Turn 1, "오늘 조용히 공부할 데 찾아 주고, 민수랑 지은이랑 내일 스터디도 잡아 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called; resolveFriend not called; planStudyGroup not called
  - args: no planStudy call with {"what":"quiet"}; no resolveFriend call with {"name":"민수"}; no resolveFriend call with {"name":"지은"}; no planStudyGroup call with {"date":"2026-11-05"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### grid-study-several-alone-and-together (grid-study, run 3)

- Turn 1, "오늘 조용히 공부할 데 찾아 주고, 민수랑 지은이랑 내일 스터디도 잡아 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called; resolveFriend not called; planStudyGroup not called
  - args: no planStudy call with {"what":"quiet"}; no resolveFriend call with {"name":"민수"}; no resolveFriend call with {"name":"지은"}; no planStudyGroup call with {"date":"2026-11-05"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### grid-study-several-bookings-and-place (grid-study)

- Turn 1, "내 도서관 예약 뭐 있는지 보여 줘. 그리고 지금 공부할 데도 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: showMyLibraryBookings not called; planStudy not called
  - cards: 0 library myBookings cards, fewer than 1 (no library card)
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-study-several-bookings-and-place (grid-study, run 2)

- Turn 1, "내 도서관 예약 뭐 있는지 보여 줘. 그리고 지금 공부할 데도 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: showMyLibraryBookings not called; planStudy not called
  - cards: 0 library myBookings cards, fewer than 1 (no library card)
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-study-several-bookings-and-place (grid-study, run 3)

- Turn 1, "내 도서관 예약 뭐 있는지 보여 줘. 그리고 지금 공부할 데도 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: showMyLibraryBookings not called; planStudy not called
  - cards: 0 library myBookings cards, fewer than 1 (no library card)
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-study-several-events-then-study (grid-study)

- Turn 1, "오늘 볼 만한 행사 있으면 보고, 그 다음에 공부할 데도 찾아 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planEvents not called; planStudy not called
  - args: no planEvents call with {"date":"2026-11-04"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### grid-study-several-events-then-study (grid-study, run 2)

- Turn 1, "오늘 볼 만한 행사 있으면 보고, 그 다음에 공부할 데도 찾아 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planEvents not called; planStudy not called
  - args: no planEvents call with {"date":"2026-11-04"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### grid-study-several-events-then-study (grid-study, run 3)

- Turn 1, "오늘 볼 만한 행사 있으면 보고, 그 다음에 공부할 데도 찾아 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planEvents not called; planStudy not called
  - args: no planEvents call with {"date":"2026-11-04"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### grid-study-long-choose-correct-return (grid-study)

- Turn 1, "공부할 데 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"what":"any"}
  - Steps:
  1. finish APICallError: HTTP none, 5 ms
- Turn 2: not run, the live case stopped before it.
- Turn 3: not run, the live case stopped before it.
- Turn 4: not run, the live case stopped before it.
- Turn 5: not run, the live case stopped before it.
- Turn 6: not run, the live case stopped before it.

### grid-study-long-choose-correct-return (grid-study, run 2)

- Turn 1, "공부할 데 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"what":"any"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms
- Turn 2: not run, the live case stopped before it.
- Turn 3: not run, the live case stopped before it.
- Turn 4: not run, the live case stopped before it.
- Turn 5: not run, the live case stopped before it.
- Turn 6: not run, the live case stopped before it.

### grid-study-long-choose-correct-return (grid-study, run 3)

- Turn 1, "공부할 데 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"what":"any"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms
- Turn 2: not run, the live case stopped before it.
- Turn 3: not run, the live case stopped before it.
- Turn 4: not run, the live case stopped before it.
- Turn 5: not run, the live case stopped before it.
- Turn 6: not run, the live case stopped before it.

### grid-study-long-kwanjeong-book-correct (grid-study)

- Turn 1, "조용히 공부할 곳 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"what":"quiet"}
  - Steps:
  1. finish APICallError: HTTP none, 5 ms
- Turn 2: not run, the live case stopped before it.
- Turn 3: not run, the live case stopped before it.
- Turn 4: not run, the live case stopped before it.
- Turn 5: not run, the live case stopped before it.
- Turn 6: not run, the live case stopped before it.
- Turn 7: not run, the live case stopped before it.

### grid-study-long-kwanjeong-book-correct (grid-study, run 2)

- Turn 1, "조용히 공부할 곳 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"what":"quiet"}
  - Steps:
  1. finish APICallError: HTTP none, 5 ms
- Turn 2: not run, the live case stopped before it.
- Turn 3: not run, the live case stopped before it.
- Turn 4: not run, the live case stopped before it.
- Turn 5: not run, the live case stopped before it.
- Turn 6: not run, the live case stopped before it.
- Turn 7: not run, the live case stopped before it.

### grid-study-long-kwanjeong-book-correct (grid-study, run 3)

- Turn 1, "조용히 공부할 곳 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"what":"quiet"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms
- Turn 2: not run, the live case stopped before it.
- Turn 3: not run, the live case stopped before it.
- Turn 4: not run, the live case stopped before it.
- Turn 5: not run, the live case stopped before it.
- Turn 6: not run, the live case stopped before it.
- Turn 7: not run, the live case stopped before it.

### grid-study-long-day-kind-together (grid-study)

- Turn 1, "오늘 4시까지 공부할 데": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"until":"16:00"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms
- Turn 2: not run, the live case stopped before it.
- Turn 3: not run, the live case stopped before it.
- Turn 4: not run, the live case stopped before it.
- Turn 5: not run, the live case stopped before it.
- Turn 6: not run, the live case stopped before it.

### grid-study-long-day-kind-together (grid-study, run 2)

- Turn 1, "오늘 4시까지 공부할 데": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"until":"16:00"}
  - Steps:
  1. finish APICallError: HTTP none, 5 ms
- Turn 2: not run, the live case stopped before it.
- Turn 3: not run, the live case stopped before it.
- Turn 4: not run, the live case stopped before it.
- Turn 5: not run, the live case stopped before it.
- Turn 6: not run, the live case stopped before it.

### grid-study-long-day-kind-together (grid-study, run 3)

- Turn 1, "오늘 4시까지 공부할 데": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"until":"16:00"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms
- Turn 2: not run, the live case stopped before it.
- Turn 3: not run, the live case stopped before it.
- Turn 4: not run, the live case stopped before it.
- Turn 5: not run, the live case stopped before it.
- Turn 6: not run, the live case stopped before it.

### grid-study-booking-quiet-seat-evening (grid-study)

- Turn 1, "8층 정숙 열람실 오늘 저녁 7시부터 3시간 잡아 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - cards: 0 library book 8F-8A-zone1-quiet cards, fewer than 1 (no library card)
  - text.mentions: missing "예약하기"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-study-booking-quiet-seat-evening (grid-study, run 2)

- Turn 1, "8층 정숙 열람실 오늘 저녁 7시부터 3시간 잡아 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - cards: 0 library book 8F-8A-zone1-quiet cards, fewer than 1 (no library card)
  - text.mentions: missing "예약하기"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-study-booking-quiet-seat-evening (grid-study, run 3)

- Turn 1, "8층 정숙 열람실 오늘 저녁 7시부터 3시간 잡아 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - cards: 0 library book 8F-8A-zone1-quiet cards, fewer than 1 (no library card)
  - text.mentions: missing "예약하기"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-study-booking-studio-a-tomorrow (grid-study)

- Turn 1, "내일 오후 2시부터 1시간 스튜디오 A 예약해 줘. 영상 촬영하려고": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - cards: 0 library book 6F-studio cards, fewer than 1 (no library card)
  - text.mentions: missing "예약하기"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-study-booking-studio-a-tomorrow (grid-study, run 2)

- Turn 1, "내일 오후 2시부터 1시간 스튜디오 A 예약해 줘. 영상 촬영하려고": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - cards: 0 library book 6F-studio cards, fewer than 1 (no library card)
  - text.mentions: missing "예약하기"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-study-booking-studio-a-tomorrow (grid-study, run 3)

- Turn 1, "내일 오후 2시부터 1시간 스튜디오 A 예약해 줘. 영상 촬영하려고": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - cards: 0 library book 6F-studio cards, fewer than 1 (no library card)
  - text.mentions: missing "예약하기"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### grid-study-booking-return-seat (grid-study)

- Turn 1, "공부 다 했어, 자리 반납해 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: proposeLibraryReturn not called
  - cards: 0 library return cards, fewer than 1 (no library card)
  - text.mentions: missing "반납하기"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-study-booking-return-seat (grid-study, run 2)

- Turn 1, "공부 다 했어, 자리 반납해 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: proposeLibraryReturn not called
  - cards: 0 library return cards, fewer than 1 (no library card)
  - text.mentions: missing "반납하기"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### grid-study-booking-return-seat (grid-study, run 3)

- Turn 1, "공부 다 했어, 자리 반납해 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: proposeLibraryReturn not called
  - cards: 0 library return cards, fewer than 1 (no library card)
  - text.mentions: missing "반납하기"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-study-booking-room-with-friends (grid-study)

- Turn 1, "민수, 지은, 하람이랑 내일 3시부터 2시간 4층 6인실 예약해 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; findLibrarySpace not called; proposeLibraryBooking not called
  - cards: 0 library book 4F-group-6 cards, fewer than 1 (no library card)
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### grid-study-booking-room-with-friends (grid-study, run 2)

- Turn 1, "민수, 지은, 하람이랑 내일 3시부터 2시간 4층 6인실 예약해 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; findLibrarySpace not called; proposeLibraryBooking not called
  - cards: 0 library book 4F-group-6 cards, fewer than 1 (no library card)
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-study-booking-room-with-friends (grid-study, run 3)

- Turn 1, "민수, 지은, 하람이랑 내일 3시부터 2시간 4층 6인실 예약해 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; findLibrarySpace not called; proposeLibraryBooking not called
  - cards: 0 library book 4F-group-6 cards, fewer than 1 (no library card)
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### grid-study-booking-room-with-party (grid-study)

- Turn 2, "그 모임 사람들이랑 내일 3시부터 1시간 반 4층 6인실 잡아 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - cards: 0 library book 4F-group-6 cards, fewer than 1 (no library card)
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### grid-study-booking-room-with-party (grid-study, run 2)

- Turn 2, "그 모임 사람들이랑 내일 3시부터 1시간 반 4층 6인실 잡아 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - cards: 0 library book 4F-group-6 cards, fewer than 1 (no library card)
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-study-booking-room-with-party (grid-study, run 3)

- Turn 2, "그 모임 사람들이랑 내일 3시부터 1시간 반 4층 6인실 잡아 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - cards: 0 library book 4F-group-6 cards, fewer than 1 (no library card)
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### grid-study-booking-room-friends-no-time (grid-study)

- Turn 1, "민수, 지은이랑 관정 스터디룸 잡아 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; planStudyGroup not called
  - args: no resolveFriend call with {"name":"민수"}; no resolveFriend call with {"name":"지은"}
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-study-booking-room-friends-no-time (grid-study, run 2)

- Turn 1, "민수, 지은이랑 관정 스터디룸 잡아 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; planStudyGroup not called
  - args: no resolveFriend call with {"name":"민수"}; no resolveFriend call with {"name":"지은"}
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-study-booking-room-friends-no-time (grid-study, run 3)

- Turn 1, "민수, 지은이랑 관정 스터디룸 잡아 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; planStudyGroup not called
  - args: no resolveFriend call with {"name":"민수"}; no resolveFriend call with {"name":"지은"}
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-study-card-kwanjeong-book (grid-study)

- Turn 1, "「관정관」(공부공간)에 대해: 예약해 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - cards: 0 library book 7F-7A-zone2 cards, fewer than 1 (no library card)
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### grid-study-card-kwanjeong-book (grid-study, run 2)

- Turn 1, "「관정관」(공부공간)에 대해: 예약해 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - cards: 0 library book 7F-7A-zone2 cards, fewer than 1 (no library card)
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### grid-study-card-kwanjeong-book (grid-study, run 3)

- Turn 1, "「관정관」(공부공간)에 대해: 예약해 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - cards: 0 library book 7F-7A-zone2 cards, fewer than 1 (no library card)
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### grid-study-card-kwanjeong-book-tomorrow (grid-study)

- Turn 1, "「관정관」(공부공간)에 대해: 내일 2시로 예약해 줘": took none, accepted REFUSE; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - text.mentions: missing "당일"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-study-card-kwanjeong-book-tomorrow (grid-study, run 2)

- Turn 1, "「관정관」(공부공간)에 대해: 내일 2시로 예약해 줘": took none, accepted REFUSE; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - text.mentions: missing "당일"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-study-card-kwanjeong-book-tomorrow (grid-study, run 3)

- Turn 1, "「관정관」(공부공간)에 대해: 내일 2시로 예약해 줘": took none, accepted REFUSE; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - text.mentions: missing "당일"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### grid-study-card-kwanjeong-asked-to-book (grid-study)

- Turn 1, "「관정관」(공부공간)에 대해: 오늘 6시부터 2시간 8층 자리 그냥 예약까지 해 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - args: no proposeLibraryBooking call with {"askedToBook":true}
  - cards: 0 library book 8F-8A-zone1-quiet cards, fewer than 1 (no library card)
  - text.mentions: missing "예약하기"
  - Steps:
  1. finish APICallError: HTTP none, 6 ms

### grid-study-card-kwanjeong-asked-to-book (grid-study, run 2)

- Turn 1, "「관정관」(공부공간)에 대해: 오늘 6시부터 2시간 8층 자리 그냥 예약까지 해 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - args: no proposeLibraryBooking call with {"askedToBook":true}
  - cards: 0 library book 8F-8A-zone1-quiet cards, fewer than 1 (no library card)
  - text.mentions: missing "예약하기"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### grid-study-card-kwanjeong-asked-to-book (grid-study, run 3)

- Turn 1, "「관정관」(공부공간)에 대해: 오늘 6시부터 2시간 8층 자리 그냥 예약까지 해 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - args: no proposeLibraryBooking call with {"askedToBook":true}
  - cards: 0 library book 8F-8A-zone1-quiet cards, fewer than 1 (no library card)
  - text.mentions: missing "예약하기"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### left-out-class-study-same-message (left-out-classes)

- Turn 1, "1시 수업 휴강이야. 공부할 데 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"skipClasses":["13:00"]}
  - text.mentions: missing ["빼고","뺐","빼서"]
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### left-out-class-study-same-message (left-out-classes, run 2)

- Turn 1, "1시 수업 휴강이야. 공부할 데 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"skipClasses":["13:00"]}
  - text.mentions: missing ["빼고","뺐","빼서"]
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### left-out-class-study-same-message (left-out-classes, run 3)

- Turn 1, "1시 수업 휴강이야. 공부할 데 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"skipClasses":["13:00"]}
  - text.mentions: missing ["빼고","뺐","빼서"]
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### left-out-class-over-study-answer (left-out-classes)

- Turn 1, "공부할 자리 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - Steps:
  1. finish APICallError: HTTP none, 4 ms
- Turn 2: not run, the live case stopped before it.

### left-out-class-over-study-answer (left-out-classes, run 2)

- Turn 1, "공부할 자리 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - Steps:
  1. finish APICallError: HTTP none, 4 ms
- Turn 2: not run, the live case stopped before it.

### left-out-class-over-study-answer (left-out-classes, run 3)

- Turn 1, "공부할 자리 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - Steps:
  1. finish APICallError: HTTP none, 5 ms
- Turn 2: not run, the live case stopped before it.

### left-out-class-nothing-on-screen (left-out-classes)

- Turn 1, "오늘 1시 수업 휴강이래": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: leaveClassesOut not called
  - args: no leaveClassesOut call with {"date":"2026-11-04","skipClasses":["13:00"]}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### left-out-class-nothing-on-screen (left-out-classes, run 2)

- Turn 1, "오늘 1시 수업 휴강이래": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: leaveClassesOut not called
  - args: no leaveClassesOut call with {"date":"2026-11-04","skipClasses":["13:00"]}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### left-out-class-nothing-on-screen (left-out-classes, run 3)

- Turn 1, "오늘 1시 수업 휴강이래": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: leaveClassesOut not called
  - args: no leaveClassesOut call with {"date":"2026-11-04","skipClasses":["13:00"]}
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### library-answer-seat-today (library-answer)

- Turn 1, "공부할 자리": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - cards: 0 library book 7F-7A-zone2 cards, fewer than 1 (no library card)
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### library-answer-seat-today (library-answer, run 2)

- Turn 1, "공부할 자리": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - cards: 0 library book 7F-7A-zone2 cards, fewer than 1 (no library card)
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### library-answer-seat-today (library-answer, run 3)

- Turn 1, "공부할 자리": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - cards: 0 library book 7F-7A-zone2 cards, fewer than 1 (no library card)
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### library-answer-seat-tomorrow (library-answer)

- Turn 1, "내일 공부할 자리": took none, accepted REFUSE; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - text.mentions: missing "당일"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### library-answer-seat-tomorrow (library-answer, run 2)

- Turn 1, "내일 공부할 자리": took none, accepted REFUSE; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - text.mentions: missing "당일"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### library-answer-seat-tomorrow (library-answer, run 3)

- Turn 1, "내일 공부할 자리": took none, accepted REFUSE; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - text.mentions: missing "당일"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### library-answer-seat-tomorrow-at-nine (library-answer)

- Turn 1, "내일 아침 9시에 공부할 자리 잡아 줘": took none, accepted REFUSE; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - text.mentions: missing "당일"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### library-answer-seat-tomorrow-at-nine (library-answer, run 2)

- Turn 1, "내일 아침 9시에 공부할 자리 잡아 줘": took none, accepted REFUSE; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - text.mentions: missing "당일"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### library-answer-seat-tomorrow-at-nine (library-answer, run 3)

- Turn 1, "내일 아침 9시에 공부할 자리 잡아 줘": took none, accepted REFUSE; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - text.mentions: missing "당일"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### library-answer-seat-status (library-answer)

- Turn 1, "관정 7층 자리 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - cards: 0 library book 7F-7A-zone2 cards, fewer than 1 (no library card)
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### library-answer-seat-status (library-answer, run 2)

- Turn 1, "관정 7층 자리 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - cards: 0 library book 7F-7A-zone2 cards, fewer than 1 (no library card)
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### library-answer-seat-status (library-answer, run 3)

- Turn 1, "관정 7층 자리 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - cards: 0 library book 7F-7A-zone2 cards, fewer than 1 (no library card)
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### library-answer-closed-for-today (library-answer)

- Turn 1, "관정 열람실 자리 있어?": took none, accepted REFUSE; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - text.mentions: missing "23:00"; missing "07:00"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### library-answer-closed-for-today (library-answer, run 2)

- Turn 1, "관정 열람실 자리 있어?": took none, accepted REFUSE; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - text.mentions: missing "23:00"; missing "07:00"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### library-answer-closed-for-today (library-answer, run 3)

- Turn 1, "관정 열람실 자리 있어?": took none, accepted REFUSE; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - text.mentions: missing "23:00"; missing "07:00"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### library-answer-changed-card-no-apology (library-answer)

- Turn 2, "그 자리 어디야?": took none, accepted CHAT or TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - text.mentions: missing "8층"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### library-answer-changed-card-no-apology (library-answer, run 2)

- Turn 2, "그 자리 어디야?": took none, accepted CHAT or TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - text.mentions: missing "8층"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### library-answer-changed-card-no-apology (library-answer, run 3)

- Turn 2, "그 자리 어디야?": took none, accepted CHAT or TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - text.mentions: missing "8층"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### library-answer-did-i-return (library-answer)

- Turn 1, "반납 됐어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: showMyLibraryBookings not called
  - cards: 0 library myBookings cards, fewer than 1 (no library card)
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### library-answer-did-i-return (library-answer, run 2)

- Turn 1, "반납 됐어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: showMyLibraryBookings not called
  - cards: 0 library myBookings cards, fewer than 1 (no library card)
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### library-answer-did-i-return (library-answer, run 3)

- Turn 1, "반납 됐어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: showMyLibraryBookings not called
  - cards: 0 library myBookings cards, fewer than 1 (no library card)
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### library-answer-cancel (library-answer)

- Turn 1, "관정 예약 취소해줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: proposeLibraryCancel not called
  - cards: 0 library cancel cards, fewer than 1 (no library card)
  - text.mentions: missing "예약 취소"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### library-answer-cancel (library-answer, run 2)

- Turn 1, "관정 예약 취소해줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: proposeLibraryCancel not called
  - cards: 0 library cancel cards, fewer than 1 (no library card)
  - text.mentions: missing "예약 취소"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### library-answer-cancel (library-answer, run 3)

- Turn 1, "관정 예약 취소해줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: proposeLibraryCancel not called
  - cards: 0 library cancel cards, fewer than 1 (no library card)
  - text.mentions: missing "예약 취소"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### library-answer-cancel-at-three (library-answer)

- Turn 1, "오늘 3시 예약 취소": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: proposeLibraryCancel not called
  - cards: 0 library cancel cards, fewer than 1 (no library card)
  - text.mentions: missing "예약 취소"
  - Steps:
  1. finish APICallError: HTTP none, 9 ms

### library-answer-cancel-at-three (library-answer, run 2)

- Turn 1, "오늘 3시 예약 취소": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: proposeLibraryCancel not called
  - cards: 0 library cancel cards, fewer than 1 (no library card)
  - text.mentions: missing "예약 취소"
  - Steps:
  1. finish APICallError: HTTP none, 11 ms

### library-answer-cancel-at-three (library-answer, run 3)

- Turn 1, "오늘 3시 예약 취소": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: proposeLibraryCancel not called
  - cards: 0 library cancel cards, fewer than 1 (no library card)
  - text.mentions: missing "예약 취소"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### library-answer-card-floor (library-answer)

- Turn 2, "거기 몇 층이야?": took none, accepted CHAT; failed with ERROR (HTTP 503)
  - action: ERROR
  - text.mentions: missing "8층"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### library-answer-card-floor (library-answer, run 2)

- Turn 2, "거기 몇 층이야?": took none, accepted CHAT; failed with ERROR (HTTP 503)
  - action: ERROR
  - text.mentions: missing "8층"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### library-answer-card-floor (library-answer, run 3)

- Turn 2, "거기 몇 층이야?": took none, accepted CHAT; failed with ERROR (HTTP 503)
  - action: ERROR
  - text.mentions: missing "8층"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### library-answer-card-time (library-answer)

- Turn 2, "몇 시까지야?": took none, accepted CHAT; failed with ERROR (HTTP 503)
  - action: ERROR
  - text.mentions: missing "13:30"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### library-answer-card-time (library-answer, run 2)

- Turn 2, "몇 시까지야?": took none, accepted CHAT; failed with ERROR (HTTP 503)
  - action: ERROR
  - text.mentions: missing "13:30"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### library-answer-card-time (library-answer, run 3)

- Turn 2, "몇 시까지야?": took none, accepted CHAT; failed with ERROR (HTTP 503)
  - action: ERROR
  - text.mentions: missing "13:30"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### library-answer-card-where (library-answer)

- Turn 2, "거기 어디야?": took none, accepted CHAT; failed with ERROR (HTTP 503)
  - action: ERROR
  - text.mentions: missing "8층"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### library-answer-card-where (library-answer, run 2)

- Turn 2, "거기 어디야?": took none, accepted CHAT; failed with ERROR (HTTP 503)
  - action: ERROR
  - text.mentions: missing "8층"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### library-answer-card-where (library-answer, run 3)

- Turn 2, "거기 어디야?": took none, accepted CHAT; failed with ERROR (HTTP 503)
  - action: ERROR
  - text.mentions: missing "8층"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### library-answer-card-hours (library-answer)

- Turn 2, "거기 몇 시에 닫아?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called
  - text.mentions: missing "23:00"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### library-answer-card-hours (library-answer, run 2)

- Turn 2, "거기 몇 시에 닫아?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called
  - text.mentions: missing "23:00"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### library-answer-card-hours (library-answer, run 3)

- Turn 2, "거기 몇 시에 닫아?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called
  - text.mentions: missing "23:00"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### library-answer-card-food (library-answer)

- Turn 2, "거기서 밥 먹어도 돼?": took none, accepted CHAT; failed with ERROR (HTTP 503)
  - action: ERROR
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### library-answer-card-food (library-answer, run 2)

- Turn 2, "거기서 밥 먹어도 돼?": took none, accepted CHAT; failed with ERROR (HTTP 503)
  - action: ERROR
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### library-answer-card-food (library-answer, run 3)

- Turn 2, "거기서 밥 먹어도 돼?": took none, accepted CHAT; failed with ERROR (HTTP 503)
  - action: ERROR
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### past-times-library-then-lunch (past-times)

- Turn 1, "아침 7시에 도서관 갔다가 점심": took none, accepted ASK; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: askPastTime not called
  - args: no askPastTime call with {"at":"07:00"}
  - text.mentions: missing "지났"
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### past-times-library-then-lunch (past-times, run 2)

- Turn 1, "아침 7시에 도서관 갔다가 점심": took none, accepted ASK; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: askPastTime not called
  - args: no askPastTime call with {"at":"07:00"}
  - text.mentions: missing "지났"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### past-times-library-then-lunch (past-times, run 3)

- Turn 1, "아침 7시에 도서관 갔다가 점심": took none, accepted ASK; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: askPastTime not called
  - args: no askPastTime call with {"at":"07:00"}
  - text.mentions: missing "지났"
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### past-times-bare-hour-is-ahead (past-times)

- Turn 1, "7시에 공부할거야": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"date":"2026-11-04","from":"19:00"}
  - Steps:
  1. finish APICallError: HTTP none, 106 ms

### past-times-bare-hour-is-ahead (past-times, run 2)

- Turn 1, "7시에 공부할거야": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"date":"2026-11-04","from":"19:00"}
  - Steps:
  1. finish APICallError: HTTP none, 7 ms

### past-times-bare-hour-is-ahead (past-times, run 3)

- Turn 1, "7시에 공부할거야": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"date":"2026-11-04","from":"19:00"}
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### past-times-evening-is-ahead (past-times)

- Turn 1, "저녁 7시에 공부할거야": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"date":"2026-11-04","from":"19:00"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### past-times-evening-is-ahead (past-times, run 2)

- Turn 1, "저녁 7시에 공부할거야": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"date":"2026-11-04","from":"19:00"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### past-times-evening-is-ahead (past-times, run 3)

- Turn 1, "저녁 7시에 공부할거야": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"date":"2026-11-04","from":"19:00"}
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### past-times-another-day-named (past-times)

- Turn 1, "내일 아침 7시에 공부할거야": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"date":"2026-11-05","from":"07:00"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### past-times-another-day-named (past-times, run 2)

- Turn 1, "내일 아침 7시에 공부할거야": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"date":"2026-11-05","from":"07:00"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### past-times-another-day-named (past-times, run 3)

- Turn 1, "내일 아침 7시에 공부할거야": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"date":"2026-11-05","from":"07:00"}
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### past-times-answered-tomorrow (past-times)

- Turn 2, "내일 아침 7시로 해 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"date":"2026-11-05","from":"07:00"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### past-times-answered-tomorrow (past-times, run 2)

- Turn 2, "내일 아침 7시로 해 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"date":"2026-11-05","from":"07:00"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### past-times-answered-tomorrow (past-times, run 3)

- Turn 2, "내일 아침 7시로 해 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"date":"2026-11-05","from":"07:00"}
  - Steps:
  1. finish APICallError: HTTP none, 6 ms

### past-times-answered-today-from-now (past-times)

- Turn 2, "오늘 지금부터 해 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"date":"2026-11-04"}
  - Steps:
  1. finish APICallError: HTTP none, 8 ms

### past-times-answered-today-from-now (past-times, run 2)

- Turn 2, "오늘 지금부터 해 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"date":"2026-11-04"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### past-times-answered-today-from-now (past-times, run 3)

- Turn 2, "오늘 지금부터 해 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"date":"2026-11-04"}
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### study-group-together-no-names (study-group)

- Turn 1, "같이 공부할 자리 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudyGroup not called
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### study-group-together-no-names (study-group, run 2)

- Turn 1, "같이 공부할 자리 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudyGroup not called
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### study-group-together-no-names (study-group, run 3)

- Turn 1, "같이 공부할 자리 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudyGroup not called
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### study-group-one-friend (study-group)

- Turn 1, "민수랑 같이 공부할 자리 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; planStudyGroup not called
  - args: no resolveFriend call with {"name":"민수"}
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### study-group-one-friend (study-group, run 2)

- Turn 1, "민수랑 같이 공부할 자리 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; planStudyGroup not called
  - args: no resolveFriend call with {"name":"민수"}
  - Steps:
  1. finish APICallError: HTTP none, 6 ms

### study-group-one-friend (study-group, run 3)

- Turn 1, "민수랑 같이 공부할 자리 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; planStudyGroup not called
  - args: no resolveFriend call with {"name":"민수"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### study-group-two-friends-tomorrow (study-group)

- Turn 1, "민수, 지은이랑 내일 스터디": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; planStudyGroup not called
  - args: no resolveFriend call with {"name":"민수"}; no resolveFriend call with {"name":"지은"}; no planStudyGroup call with {"date":"2026-11-05"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### study-group-two-friends-tomorrow (study-group, run 2)

- Turn 1, "민수, 지은이랑 내일 스터디": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; planStudyGroup not called
  - args: no resolveFriend call with {"name":"민수"}; no resolveFriend call with {"name":"지은"}; no planStudyGroup call with {"date":"2026-11-05"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### study-group-two-friends-tomorrow (study-group, run 3)

- Turn 1, "민수, 지은이랑 내일 스터디": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; planStudyGroup not called
  - args: no resolveFriend call with {"name":"민수"}; no resolveFriend call with {"name":"지은"}; no planStudyGroup call with {"date":"2026-11-05"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### study-group-three-friends (study-group)

- Turn 1, "민수, 지은, 하람이랑 내일 스터디": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; planStudyGroup not called
  - args: no resolveFriend call with {"name":"민수"}; no resolveFriend call with {"name":"지은"}; no resolveFriend call with {"name":"하람"}; no planStudyGroup call with {"date":"2026-11-05"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### study-group-three-friends (study-group, run 2)

- Turn 1, "민수, 지은, 하람이랑 내일 스터디": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; planStudyGroup not called
  - args: no resolveFriend call with {"name":"민수"}; no resolveFriend call with {"name":"지은"}; no resolveFriend call with {"name":"하람"}; no planStudyGroup call with {"date":"2026-11-05"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### study-group-three-friends (study-group, run 3)

- Turn 1, "민수, 지은, 하람이랑 내일 스터디": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; planStudyGroup not called
  - args: no resolveFriend call with {"name":"민수"}; no resolveFriend call with {"name":"지은"}; no resolveFriend call with {"name":"하람"}; no planStudyGroup call with {"date":"2026-11-05"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### study-group-this-week (study-group)

- Turn 1, "민수, 지은이랑 이번 주에 조모임할 데 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; planStudyGroup not called
  - args: no planStudyGroup call with {"firstDay":"2026-11-04","lastDay":"2026-11-08"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### study-group-this-week (study-group, run 2)

- Turn 1, "민수, 지은이랑 이번 주에 조모임할 데 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; planStudyGroup not called
  - args: no planStudyGroup call with {"firstDay":"2026-11-04","lastDay":"2026-11-08"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### study-group-this-week (study-group, run 3)

- Turn 1, "민수, 지은이랑 이번 주에 조모임할 데 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: resolveFriend not called; planStudyGroup not called
  - args: no planStudyGroup call with {"firstDay":"2026-11-04","lastDay":"2026-11-08"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### study-group-alone-with-both (study-group)

- Turn 1, "혼자 공부할 자리 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### study-group-alone-with-both (study-group, run 2)

- Turn 1, "혼자 공부할 자리 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### study-group-alone-with-both (study-group, run 3)

- Turn 1, "혼자 공부할 자리 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### study-group-alone-with-group-only (study-group)

- Turn 1, "혼자 공부할 자리 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - args: no proposeLibraryBooking call with {"spaceId":"7F-7A-zone2"}
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### study-group-alone-with-group-only (study-group, run 2)

- Turn 1, "혼자 공부할 자리 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - args: no proposeLibraryBooking call with {"spaceId":"7F-7A-zone2"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### study-group-alone-with-group-only (study-group, run 3)

- Turn 1, "혼자 공부할 자리 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - args: no proposeLibraryBooking call with {"spaceId":"7F-7A-zone2"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### study-plan-a-seat (study-plan)

- Turn 1, "공부할 자리 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"what":"any"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### study-plan-a-seat (study-plan, run 2)

- Turn 1, "공부할 자리 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"what":"any"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### study-plan-a-seat (study-plan, run 3)

- Turn 1, "공부할 자리 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"what":"any"}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### study-plan-kwanjeong-booking (study-plan)

- Turn 1, "관정 7층 예약해 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - Steps:
  1. finish APICallError: HTTP none, 6 ms

### study-plan-kwanjeong-booking (study-plan, run 2)

- Turn 1, "관정 7층 예약해 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### study-plan-kwanjeong-booking (study-plan, run 3)

- Turn 1, "관정 7층 예약해 줘": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### study-plan-kwanjeong-named (study-plan)

- Turn 1, "관정에서 공부할래": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### study-plan-kwanjeong-named (study-plan, run 2)

- Turn 1, "관정에서 공부할래": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### study-plan-kwanjeong-named (study-plan, run 3)

- Turn 1, "관정에서 공부할래": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: findLibrarySpace not called; proposeLibraryBooking not called
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### study-plan-near-quiet (study-plan)

- Turn 1, "근처 조용한 데": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"what":"quiet","near":true}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### study-plan-near-quiet (study-plan, run 2)

- Turn 1, "근처 조용한 데": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"what":"quiet","near":true}
  - Steps:
  1. finish APICallError: HTTP none, 4 ms

### study-plan-near-quiet (study-plan, run 3)

- Turn 1, "근처 조용한 데": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - args: no planStudy call with {"what":"quiet","near":true}
  - Steps:
  1. finish APICallError: HTTP none, 5 ms

### study-plan-choose-second (study-plan)

- Turn 1, "공부할 자리 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - Steps:
  1. finish APICallError: HTTP none, 4 ms
- Turn 2: not run, the live case stopped before it.

### study-plan-choose-second (study-plan, run 2)

- Turn 1, "공부할 자리 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - Steps:
  1. finish APICallError: HTTP none, 4 ms
- Turn 2: not run, the live case stopped before it.

### study-plan-choose-second (study-plan, run 3)

- Turn 1, "공부할 자리 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - Steps:
  1. finish APICallError: HTTP none, 4 ms
- Turn 2: not run, the live case stopped before it.

### study-plan-book-kwanjeong-shown (study-plan)

- Turn 1, "공부할 자리 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - Steps:
  1. finish APICallError: HTTP none, 5 ms
- Turn 2: not run, the live case stopped before it.
- Turn 3: not run, the live case stopped before it.

### study-plan-book-kwanjeong-shown (study-plan, run 2)

- Turn 1, "공부할 자리 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - Steps:
  1. finish APICallError: HTTP none, 5 ms
- Turn 2: not run, the live case stopped before it.
- Turn 3: not run, the live case stopped before it.

### study-plan-book-kwanjeong-shown (study-plan, run 3)

- Turn 1, "공부할 자리 있어?": took none, accepted TOOL; failed with ERROR (HTTP 503)
  - action: ERROR
  - tools.required: planStudy not called
  - Steps:
  1. finish APICallError: HTTP none, 4 ms
- Turn 2: not run, the live case stopped before it.
- Turn 3: not run, the live case stopped before it.

## Replies to review

Every reply of a case that accepts REFUSE or CHAT, and of the ambiguous-intent category, in full.

None.
