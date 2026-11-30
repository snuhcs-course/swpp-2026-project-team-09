# 100: Every button that starts the directions says 길찾기

Status: in-progress
Blocked by: nothing.

Native files: none. Migrations: none. Releases: the app (an OTA update).

## What was wrong

- The user (2026-11-30): "어떤 버튼은 가는 길이고 어떤 버튼은 길 찾기인데 통일 시키면 좋을 듯". The buttons that start the directions to a place said "길찾기" on the map's cards, "가는 길" on a pressed building's card, a study Lookup and a booking's ticket, and "길 안내" on a Lookup and a taken Plan.

## What changes

- One word, `ROUTE_BUTTON` = "길찾기" (`features/map/route-words.ts`, the form most of the app already used), on every such button, imported by each.
- Sentences about the way keep their words: the travel box's "가는 길 도보 5분", the toast "…까지 길 안내", the reasons "…길 안내를 할 수 없어요", the building context's example chip "여기 가는 길", and the words a Tutorial quest's 가는 길 보기 sends.
- Left as it is: the server's Tutorial quest button "가는 길 보기" (`main-server/src/assistant/lookup/quest-way-tools.ts`). It sends words to the Assistant rather than starting the directions, and changing it needs a main-server release; a follow-up if wanted.

## Acceptance criteria

- [x] `route-button-word.unit` (new): the word is 길찾기, a study card's button has it, and each of the eight buttons takes it from the shared constant and spells no other. 8 of 10 fail on the old code.
- [x] Every test and mock that named the old words as a button, rewritten (listed in the PR).
- [ ] Checked on the phone after the Release.

## Comments
