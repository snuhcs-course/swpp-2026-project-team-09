# 97: A recruiting Quest carries its steps

Parent: [P05 spec](../spec.md)
Status: in-progress
Blocked by: None.

Native files: none. Releases: the main server first; the app reads the field once it is there. No migration.

## What happens now

`GET /quests/recruiting` and the Assistant's 파티 cards give a recruiting Quest's `nextSubQuest` alone. The 파티's scene (P06 ticket 89) shows a 파티's steps, so it cannot be opened for a recruiting 파티 from the AI's list or from 찾기: the app does not know its other steps.

## What to build

- `RecruitingQuestDto.steps`: every Sub Quest ahead (not passed, not cancelled), in the Quest's order, `nextSubQuest` first, each in `NextSubQuestDto`'s shape, as an invitation's card already gives its invitee.
- `nextSubQuestOf` reads the first of them, so the two never disagree.
- The README's list of recruiting Quests says so.

## Acceptance

- [ ] Steps ahead in order, the one under way first; none once all passed; `nextSubQuest` is the first (`recruiting-steps.unit`).

## Comments
