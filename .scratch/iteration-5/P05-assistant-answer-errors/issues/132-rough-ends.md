# 132: An end written only roughly keeps the start and is not published

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: 128.

Native files: none. Releases: the main server only.

## What happens now

The 「정책&지식」 forum posts write "시간: 오전 11시 50분 발제 시작 / 오후 1시경 종료 예정" under "일시: 2026년 12월 1일(화)". `timesConsistent` reads "오후 1시" as a second start on that day and fails the session, so set C's c-048, c-091 and c-096 stay Drafts.

## What changes

|                                                                  | Was                                                      | Now                                                                                                                                       |
| ---------------------------------------------------------------- | -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| A time with 경, 쯤 or 무렵 ("오후 1시경", "1시쯤", "13:00 무렵") | Read as any time: a second start fails `timesConsistent` | Not read by `timesConsistent`: a rough time is an end the post guesses, never another start (`APPROXIMATE_TIME` in `times-consistent.ts`) |
| A session whose end is written only roughly                      | —                                                        | Published with its start and no end (`rough-ends.ts`), as a post that gives none                                                          |
| An end also written exactly                                      | Kept                                                     | Kept                                                                                                                                      |
| Another start on the same day ("오후 1시 시작(변경)")            | Fails `timesConsistent`                                  | Fails, unchanged                                                                                                                          |

## Measured: set C, development part, policy time-and-place, both Sources (saved answers, no call)

| Run                                              | ③ published right | ③ found | ③ wrong |
| ------------------------------------------------ | ----------------- | ------- | ------- |
| Rules + saved base answers, before               | 40/44             | 40/62   | 4       |
| Rules + saved base answers, after                | 42/46             | 42/62   | 4       |
| Rules + saved `period-and-names` answers, before | 46/50             | 46/62   | 4       |
| Rules + saved `period-and-names` answers, after  | 49/53             | 49/62   | 4       |

## Acceptance

- [x] `main-server/test/approximate-times.unit.test.ts`: c-048's line passes with its start and no end, with 경, 쯤 and 무렵 (failed before); an exact end is kept; another start still fails `timesConsistent`.
