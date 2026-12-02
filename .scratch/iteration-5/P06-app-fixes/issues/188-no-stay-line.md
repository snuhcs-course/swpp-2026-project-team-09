# 188: No stay line on a building's card

Status: ready-for-human

Native files: none. Migrations: none. Releases: the main server.

## What was wrong

The owner on his phone, 2026-12-02: a building's card said "09:30 수업 전까지 282분 머물 수 있어요", which he asked to take out.

## What changes

- The building card's facts lose the stay line (`place-lookup.ts`). The stay still decides the 여기서 먹기 suggestion, and the chips still carry the next item.
- Left as they are: the study answers' own "…까지 N분" and "다음 일정 전까지 머물 시간이 없어요" (`study-lookup.ts`, `study-plan.ts`), which are their own builders. The Friend, 식당 and 공부공간 cards had no such line.

## Acceptance

- [x] `place-card*.unit`, `assistant-taps.integration`, the app's `building-card.integration`.
- [ ] On the phone after the Release: no stay line on a building's card.

## Comments

### Agent usage (2026-12-02)

- Agent time: about 30 minutes, an estimate.
- Tokens: not measured apart from the session's other tickets.
