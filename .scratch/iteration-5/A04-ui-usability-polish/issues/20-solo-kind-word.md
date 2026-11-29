# 20: A Quest taken alone reads "혼자", and shows in 내 파티

Parent: [A04 spec](../spec.md)
Status: ready-for-human
Blocked by: none.

Native files: none. Releases: an app OTA update only.

## What happens now

The user's word rule of 2026-11-29 (the pages `party-quest-words` and `party-decisions`, decision 9 나): a Quest of several, or one recruiting, is a 파티; one taken alone is a 퀘스트. Only its kind word changes, to "혼자", and it shows in 내 파티.

- The main map's 퀘스트 list and 오늘's 오늘 일정 name a Quest taken alone's kind "퀘스트".
- 내 파티 leaves a Quest taken alone out, and so do its count on the 파티 tab and 내 정보's "참여 중인 파티".

## What changes

- One table of kind words, `features/quests/kind-words.ts`: 강의, 파티, 혼자, 공개 파티, 비공개 파티, 비공개.
- The kind word of a Quest taken alone is "혼자":
  - in the main map's 퀘스트 list, its kicker and its label;
  - in 오늘's 오늘 일정, its row and "내일 N개";
  - in 내 파티, the card's tag.
- 내 파티 shows a Quest taken alone, now and past. The 파티 tab's count and 내 정보's "참여 중인 파티" count it.
- Unchanged: the list's own name 퀘스트; a room's head (퀘스트 / 파티) and its 퀘스트 없애기 / 파티 없애기; the everyday map's card words; the 파티 만들기 form's words (the app-fixes session's).
- Asked, not yet built: the room's two chips "혼자" and "비공개 파티" for a Quest taken alone. No room draws a "비공개" today, so where they go is asked.

## Acceptance criteria

- [x] The Quest list calls a Quest taken alone "혼자", and a 비공개 파티 still one. (`held-alone`, changed; fails on Main.)
- [x] 내 파티 shows a Quest taken alone, now and past, tagged "혼자". (`held-alone`, changed; fails on Main.)
- [x] The 파티 tab's and 내 정보's counts count it. (`taken-alone-counts`, changed; fails on Main.)
- [ ] The room's chips, once their place is decided.
- [x] No native file changes; lint, format and types pass for all of `mobile`.

## Comments
