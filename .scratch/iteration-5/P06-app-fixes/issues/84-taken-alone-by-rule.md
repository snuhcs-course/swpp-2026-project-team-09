# 84: Whether a Quest is taken alone is read by rule, from the Quest as it is

Status: ready-for-human
Blocked by: nothing.

Native files: none. Migrations: none. Releases: the main server; the released app keeps working.

## What was wrong

- The user (2026-11-29), on his Quests of one that did not read as alone: "뿌리부터 고칠 수 있었으면 해", "룰 베이스로 하면 결함이 없었을텐데".
- `quests.taken_alone` (P03 ticket 15, #334) was a flag stored when a Quest was made alone. Only a raise of its capacity cleared it, and nothing set it when a Quest's 인원 was later brought down to one. So a 비공개 Quest left with one Holder read as a 파티: no "혼자" kind word (#829), and its room's head and 없애기 words, which read the same field, were wrong too.

## What changes

- One function decides it (`taken-alone.ts`). A Quest of the User's own, without a Global Event, is taken alone by rule from what it is now (`isTakenAlone`): Closed, exactly one Holder, and no invitation waiting for an answer, whatever its capacity. A Quest for a Global Event is taken alone only while it was made alone and has not gathered (the stored `takenAlone`). An Open or an Approval Quest of one recruits; a Class Quest is never one.
- Why the split (PR 834's review): the released app and the server use "is it taken alone" for two things. One is what the screen says (혼자, the room's head and 없애기, the counts, 파티 켜기). The other is whether something of the User's would be lost: joining another's 파티 of an event, "+ 파티 모집" and "여기로" each warn or refuse only for a 파티 that is no Quest taken alone. A 비공개 파티 made for an event with nobody invited yet holds what the User wrote, so it must stay a 파티.
- Every reader on the server uses it: the Quest DTOs' `takenAlone` (`aloneOf`), opening a Party, a Holder Note, and the Holders of an event's 파티 (`holderIdsFor`, in one query with the counts).
- Gathering stays as it was: an invitation or a raise of capacity gathers a Quest made alone, clears the stored flag, and takes its leave-by away. "여기로"'s guard reads the stored flag as before.
- No migration; the column keeps its writes and is read for a Quest for a Global Event and for gathering.

## Was / now

| Quest | Was | Now |
|---|---|---|
| Made alone (own, a Plan for one, a booked seat) | alone | alone |
| 비공개, 인원 brought down to 1, nobody invited | not alone | alone |
| 비공개 파티 of the User's own (no event) just made, nobody invited yet | not alone | alone (as the user's rule of 2026-11-28: "a 비공개 파티 with nobody in it is a Quest of one's own") |
| 비공개, one Holder, a Friend invited | not alone | not alone |
| Same, the Friend declined or the invitation cancelled | not alone | alone |
| 비공개, two Holders | not alone | not alone |
| 공개 or 승인, one Holder | not alone | not alone |
| Own Quest made alone, capacity later raised to 3 | not alone | alone (capacity plays no part) |
| 비공개 파티 for an event, nobody invited | not alone | not alone (it is the User's own, which the app warns about) |
| 비공개 Quest for an event brought down to 1 | not alone | not alone (left for an app that reads the Holders) |
| Made alone, then opened | not alone | not alone |
| A Class Quest | not alone | not alone |

## Acceptance criteria

- [x] `taken-alone-rule.integration` (new): brought down to one with nobody invited is alone and takes no Holder Note; a Friend invited is not; declined or cancelled is alone again; a second Holder is not, and takes a Holder Note; 공개 with one Holder is not. The User's Quests and the Quest's room agree in each. Fails before.
- [x] Tests that said the old stored value, rewritten to the rule:
  - `solo-quests`: a Quest made without `takenAlone` is taken alone until a Friend is invited; a raise of capacity keeps a Quest alone, and opening it gathers.
  - Five Party tests opened a Party on a Quest of the User's own (no event) with one Holder and nobody invited. They now post the Quest first (`posted` in `test/quests.ts`): `parties` (1), `party-invitations` (2), `party-join-request-answers` and `quest-party-ends`.
- [x] PR 834's review, pinned: "여기로" is refused for a 비공개 파티 of the event nobody was invited into, and the 파티 and its words stay (`plans-alone-guards`, a new case).
- [x] No migration; the released app reads the same `takenAlone` field, now right.
- [ ] Checked on the phone after the server is released.
