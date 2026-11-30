# 133: An event the User already holds a 파티 for leads to that 파티 from every entry

Status: ready-for-human

Native files: none. Migrations: none. Server: no change. Releases: an app OTA update only.

## What happens now

One person holds at most one Quest per Global Event (`quest_holders` unique on `[userId, globalEventId]`). The ways of making a 파티 for an event behave differently when the User already holds one for it:

- The 행사 tab's "+ 파티 모집" and the map card's "같이 갈 사람 찾기" (both `useOpenPartyCreate`): a 파티 held alone opens its edit form, one held with others opens its room with "이 행사에 함께 가는 파티가 이미 있어요".
- 파티 만들기 → 관련 행사 고르기: nothing marks the event. Sending attends it (`POST /quests` with `{ globalEventId, title }`); the main server's `attend` hands back the Quest the User already holds, its title unchanged, and the form then sends `PATCH /quests/:id` with its recruiting (description, capacity, Join Policy, board) and may add a `모이기` Sub Quest. When the User leads that 파티, it is changed silently, with others in it too, and the typed title is dropped. When another leads it, the `PATCH` is refused (`NOT_QUEST_LEADER`) and the form opens the room with "파티장만 할 수 있어요"; nothing changes but the User is told the wrong thing.
- The chat's Proposal card sends through the same `useSendParty` and does the same.

The form has no "discard?" confirmation today: leaving it through the picker keeps it under the opened 파티, with what it holds.

## What changes

- One decision, `ownPartyFor` in `src/features/events/own-party.ts`, and one way to it, `useOpenOwnParty` in `src/screens/events/use-party-create.ts`: none → as before; held alone → its edit form; held with others → its room with the toast. A Quest taken alone ("여기로") is none, as before. "+ 파티 모집", "같이 갈 사람 찾기" and the picker use it.
- 관련 행사 고르기: the row of such an event adds the 파티's badge and fill as 파티 찾기/모집 draws them (`ownMarkOf`, `OwnPartyMark`), "내 파티 1/4명 · 열기" or "참여 중 2/4명 · 열기", with › in place of the check. A press opens that 파티 and chooses nothing; the form stays under it. Other rows and the search are unchanged.
- Sending for an event reads the User's Quests afresh (`GET /quests`) before attending. If a 파티 for the event turns up (made on another device, or a stale list), nothing is sent: the toast says "이 행사에 내 파티가 이미 있어요" (alone) or "이 행사에 함께 가는 파티가 이미 있어요" (with others), and that 파티 opens. The Proposal card does the same and stays ready.

The guard sits in the app only. A server refusal is the only way released apps could benefit, and it would break what `attend` does on purpose: a repeated or concurrent attend (a double tap, a retry) gets the same Quest back, and a Quest taken alone turns into a 파티 through it. A `created` field in the reply would not help older apps. Left: a 파티 made on another device in the moment between the read and the attend.

## Acceptance

- [x] The picker marks the event the User holds a 파티 for, with 내 파티 or 참여 중 and the fill, and the mark stays under a search (`party-form-own-party.integration`, failing before).
- [x] A press opens the edit form of one held alone and the room of one held with others, with the toast, choosing nothing (`party-form-own-party.integration`, failing before).
- [x] A Quest taken alone keeps an ordinary row (`party-form-own-party.integration`).
- [x] Sending with a 파티 held for the event sends no `POST /quests`, no `PATCH` and no Sub Quest, and opens that 파티 (`party-form-own-party.integration`, failing before).
- [x] "+ 파티 모집" behaves as before through the shared function (`events-recruiting.integration`).
- [x] `ownPartyFor`, `ownPartyHref`, `ownMarkOf` (`features/own-party.unit`).

## Follow-up

- `recruiting-sheet.tsx` still draws its row badge and fill itself; once #908 (which edits that file) merges, its `Row` should use `OwnPartyMark`.

## Comments

### Agent usage (2026-12-01)

- Agent time: about 3.5 hours of agent work in one session (an estimate; much of it was integration tests running slowly under a heavy machine load).
- Tokens: input 17.0M in all: 210 uncached, 16.7M cache reads, 0.24M cache writes. Output 56K. No subagents.
