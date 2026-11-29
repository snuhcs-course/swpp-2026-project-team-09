# 82: Whether a Quest is taken alone is read by rule, from the Quest as it is

Status: ready-for-human
Blocked by: nothing.

Native files: none. Migrations: none. Releases: the main server; the released app keeps working.

## What was wrong

- The user (2026-11-29), on his Quests of one that did not read as alone: "뿌리부터 고칠 수 있었으면 해", "룰 베이스로 하면 결함이 없었을텐데".
- `quests.taken_alone` (P03 ticket 15, #334) was a flag stored when a Quest was made alone. Only a raise of its capacity cleared it, and nothing set it when a Quest's 인원 was later brought down to one. So a 비공개 Quest left with one Holder read as a 파티: no "혼자" kind word (#829), and its room's head and 없애기 words, which read the same field, were wrong too.

## What changes

- One function decides it (`isTakenAlone`, `main-server/src/quests/taken-alone.ts`). A Quest is taken alone when it is Closed, has exactly one Holder, and has no invitation waiting for an answer. Capacity plays no part. An Open or an Approval Quest of one recruits, and a Class Quest, never stored, is never one.
- Every reader on the server uses it in place of the column:
  - the Quest DTOs' `takenAlone`, sent to the app (`aloneOf`, from the Holders and invitations the Quest is read with);
  - opening a Party (`parties.service`) and a Holder Note (`holder-note.service`), both refused for a Quest taken alone;
  - an invitation into a Quest taken alone with a capacity of 1, made alone or brought down to one, which gathers it: 4 places, its leave-by goes, `party_creation_completed` (`gatheringFrom`). A 비공개 파티 of more places that nobody was invited into yet takes an invitation as it is, so it is not counted as a 파티 made twice;
  - the Leader's change of settings, where opening it gathers it;
  - a Plan's check of the Quest held for an event (`plans.service`);
  - the Holders of an event's 파티 (`holderIdsFor`, in one query with the counts).
- A seat's stay is refused an invitation and a change by `seatStay` alone, since it is always taken alone.
- Opening a Party follows the rule too: a 비공개 Quest its one Holder holds with nobody invited switches no Party on (`QUEST_TAKEN_ALONE`) until a Friend is invited, someone joins or it is posted. The released app already hides "파티 켜기" for a Quest whose `takenAlone` is true, so the server's gate and the app agree.
- The column: nothing reads it. The writes that made a Quest alone are kept and harmless; the two that cleared it are gone. No migration.

## Was / now

| Quest | Was | Now |
|---|---|---|
| Made alone (own, a Plan for one, a booked seat) | alone | alone |
| 비공개, 인원 brought down to 1, nobody invited | not alone | alone |
| 비공개 파티 just made, its maker alone and nobody invited yet | not alone | alone (as the user's rule of 2026-11-28: "a 비공개 파티 with nobody in it is a Quest of one's own") |
| 비공개, one Holder, a Friend invited | not alone | not alone |
| Same, the Friend declined or the invitation cancelled | not alone | alone |
| 비공개, two Holders | not alone | not alone |
| 공개 or 승인, one Holder | not alone | not alone |
| Made alone, capacity later raised to 3 | not alone | alone (capacity plays no part) |
| Made alone, then opened | not alone | not alone |
| A Class Quest | not alone | not alone |

## Acceptance criteria

- [x] `taken-alone-rule.integration` (new): brought down to one with nobody invited is alone and takes no Holder Note; a Friend invited is not; declined or cancelled is alone again; a second Holder is not, and takes a Holder Note; 공개 with one Holder is not. The User's Quests and the Quest's room agree in each. Fails before.
- [x] Tests that said the old stored value, rewritten to the rule:
  - `solo-quests`: a Quest made without `takenAlone` is taken alone until a Friend is invited; a raise of capacity keeps a Quest alone, and opening it gathers.
  - `quests` (attending an event) and `plans-alone-guards` (the party form for an event taken alone): the Quest of one Holder with nobody invited reads as alone.
  - Eleven Party tests opened a Party on a 비공개 Quest of one Holder with nobody invited. They now post the Quest first (`posted` in `test/quests.ts`): `parties` (4), `party-concurrency`, `party-entry`, `party-invitations` (2), `party-join-request-answers`, `party-leaving` and `party-list`.
- [x] No migration; the released app reads the same `takenAlone` field, now right.
- [ ] Checked on the phone after the server is released.
