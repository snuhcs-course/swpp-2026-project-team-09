# 133: A post whose text names more days than the rules read is still judged

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none. Releases: the main server only.

## What happens now

A Judgement reads a post only for its sessions the rules did not read (`isJudgeable`). Set C's c-075, an exhibition "2026년 12월 2일(수) – 12월 3일(목)" whose opening "일시: 2026년 12월 2일(수) 오전 10시" the rules read, is never judged, and its second day is never published.

## What changes

|                                           | Was                    | Now                                                                                                                            |
| ----------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| A post whose every session the rules read | Never judged           | Judged when its text writes a day none of them is on (`namesOtherDays` in `other-days.ts`), an application period's line apart |
| Its sessions the rules read               | Published by the rules | Unchanged; the Judgement's same sittings are not new and settle nothing                                                        |
| A post that names only the days read      | Not judged             | Not judged                                                                                                                     |

More posts are judged: in the development part, those whose text names another day (USD 0.003 of new calls for them).

## Measured: set C, development part, policy time-and-place, both Sources

| Run                                                                    | ③ published right | ③ found | ③ wrong |
| ---------------------------------------------------------------------- | ----------------- | ------- | ------- |
| Rules + saved `period-and-names` answers, before                       | 49/53             | 49/62   | 4       |
| Rules + `period-and-names` answers, after (new posts asked, USD 0.003) | 50/54             | 50/62   | 4       |

## Acceptance

- [x] `main-server/test/other-days.unit.test.ts`: `waitsForAJudgement` waits for a post whose text names another day (failed before) and not for one that names only the day read; `namesOtherDays` leaves out an application period and a post the rules read nothing of.
