# 140: A title's day refuses a session on another day

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none.

## What happens now

The refusing rules read rounds, 대면/비대면 and roles from titles, not a day a title names. With Drafts a Judgement read as candidates (141), a Judgement that read one health-week programme twice, "2026년 건강주간 행사 <잔디 위 태극권> 프로그램 (11월 4일 수요일)" on 11-04 and 11-05, met the 11-05 post of the same programme: the normalised titles are equal and the starts equal, so the title rule merged two events (set B, b-086 and b-111).

## What changes

|                                                          | Was             | Now                                                                                                                                                                                        |
| -------------------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A title naming one day, against a session on another day | Compared        | Refused, `different_days`                                                                                                                                                                  |
| Read as a title's day                                    | —               | "11월 4일", "10/19", "2026.10.28"; not a range's first day ("11.4.~11.6.") nor a deadline ("~11/1", "11월 20일까지")                                                                       |
| A title naming two days or more                          | —               | Says nothing                                                                                                                                                                               |
| The round a title is composed with, "title (n회차)"      | Read as a round | Not read: two posts of one event number their sittings apart (the worker's row number today, a count by start after P05-127). A round in the post's own words, "4회차 특강", still refuses |

## Acceptance

- [x] `main-server/test/same-event.unit.test.ts`: the day refusals and what is not read; composed rounds not read, and two composed titles of one start left equal for the title rule. Two old cases that wrote a round as "(1회차)" now write it in the post's own words.
- [x] Set B: with 141, wrong merges 2 → 0 (README, "Same-event misses").

## Comments

### Agent usage (2026-12-03)

- Agent time: about 2.5 h for P05-140 to P05-143 together (an estimate), one session (same-event-misses), no subagents.
- Tokens: the app does not report the split for this session. Estimate for the four tickets together: about 12M input, nearly all of it cache reads, about 0.4M cache writes, and about 120,000 output. Model calls for set B: USD 0.0585 through OpenRouter.
