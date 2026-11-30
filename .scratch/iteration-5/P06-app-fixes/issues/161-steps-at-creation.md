# 161: 파티 만들기 takes more 일정 at creation

Status: ready-for-human

Native files: none. Migrations: none. Server: no change. Releases: an app OTA update only.

## What happens now

파티 만들기 takes one time and place, the 파티's first 일정. More 일정 can only be added later, in the room's `일정` section with "+ 일정 추가".

## What changes

- The room's numbered rows, "+ 일정 추가" and its 일정 sheet become one shared component, `PlanSteps` (`src/screens/room/plan-steps.tsx`). The room's `PlanSection` and the new form both use it.
- In a new 파티 form, a grey section title "일정" (as "파티 설정") stands over the time, place and 관련 행사 box, which stays the first 일정, and `PlanSteps` follows it with rows numbered from 2. A row's place is plain words there, with no link to the small map: nothing is there to visit yet, and the row's press edits it. A row opens the same sheet, and its 일정 삭제 removes the 일정 before posting. The 일정 are kept in the form (`PartyForm.steps`, `src/features/party/form-steps.ts`). The edit form has no such section, since the room changes the 일정.
- Posting is still one press:
  - Without an event, `POST /quests/own` sends `subQuests` (the box's 일정 first, then the rest in order), and the main server makes the 파티 and every 일정 in one transaction. A refusal makes nothing and keeps the form with its 일정. A 파티 with one 일정 still sends `subQuest`, as before.
  - For an event, attending makes the Quest on its own (`attend` takes no 일정). The form's 일정 are then added one by one in order, after the recruiting and `모이기`, each with its own `Idempotency-Key`. If one is refused, the made 파티's room opens with "일부 일정을 저장하지 못했어요", so the maker always sees the 파티 and what it holds.

- A second press of 파티 올리기 after a lost answer finishes the 파티 the main server may already have made (`form/use-retry.ts`), taken from #924's review:
  - Without an event, the form sends the same `Idempotency-Key` while the 파티 is unchanged, so the main server answers with the 파티 it made.
  - For an event, an event this form already attended is attended again, and the Quest found is filled in instead of being opened as a 파티 held from before.

## Acceptance

- [x] Two 일정 added in the form are posted with the 파티, in order, in one request (`party-form-steps.integration`, failing before).
- [x] An 일정 removed before posting is not sent (`party-form-steps.integration`, failing before).
- [x] A refused post makes nothing and keeps the form and its 일정 (`party-form-steps.integration`, failing before).
- [x] For an event, the 일정 follow the attend in order; a refused one opens the room and says so (`party-form-steps.integration`, failing before).
- [x] A second press after a lost answer sends the same key, or attends again and fills in the Quest (`party-form-lost-answer.integration`, failing before).
- [x] An 일정 added while an earlier one waits for its place to be named is kept (`party-form-steps.integration`, failing before).
- [x] "+ 일정 추가" goes at 20 일정, the main server's most (`canAddStep`, `features/party-form-steps.unit`).
- [x] `formStepOf`, `withStep`, `withoutStep` and `makingOf` with 일정 (`features/party-form-steps.unit`).
- [x] The room's 일정 section is unchanged (`room-plan.integration`, `room-plan-untimed.integration`).

## Comments

### Agent usage (2026-12-01)

- Agent time: about 1.5 hours in one session (an estimate). It includes the #924 review fix made first in the same stretch, and slow emulator runs under a heavy machine load.
- Tokens: input 46.6M in all: 428 uncached, 46.2M cache reads, 0.33M cache writes. Output 92K. No subagents.
