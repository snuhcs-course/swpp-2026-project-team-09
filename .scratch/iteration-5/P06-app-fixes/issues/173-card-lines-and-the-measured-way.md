# 173: A card's lines, and 길찾기 by the way the card measured

Status: ready-for-human
Blocked by: none.

Native files: none. Migrations: none. Releases: an app OTA update, and the main server (the card's words, `strong`, and the guide's start and ride are the server's).

## What was wrong

These are from the owner's phone, 2026-12-01, with the proposal page "건물 카드의 길 줄":

- A pressed building's card and a Friend's card drew their first line in bold. The server marked a card's first fact strong; the cards the app writes have no bold line.
- Off campus, "걸어서 16분 · 18:46 도착" was measured from the main gate, but the card did not say so.
- The shuttle's two lines both had the route icon, and the second wrapped onto two lines.
- 길찾기 drew only a walk. Where the card said "셔틀로 15분", it walked to the boarding stop. Off campus it drew nothing, saying "캠퍼스 밖에 있어요".
- A Friend's name stood against the face; a place's name had room after its round.
- A 식당's and a 공부공간's kicker repeated the building's number ("식당 · 학식 · 85동"). Their place line had the number only, so a building with a mark on it was never named.

## What changes

The owner chose the recommended options. On the shuttle he chose no new icon: "그냥 기존이랑 통일".

- **One weight.** The server marks no fact strong (`card.ts`), and the app draws `strong` as any other line (`card-facts.tsx`).
- **The start is said.** A card's way line says where it was measured from, unless that is where the User is: "정문에서 걸어서 16분 · 18:46 도착", "24동에서 걸어서 4분 · …" (`place-lookup.ts`).
- **The shuttle's detail line.** How the shuttle is taken is a fact without an icon (`icon: null`). The app draws it small and grey on one line, under the shuttle's line.
- **길찾기 by the measured way.** One `guideOf` for every answer that measured a way. It gives `to`, `from` when the start is not the User's position, and `ride` (boarding and alighting stop) when the way takes the shuttle. The app draws the walk to the stop, the ride on the shuttle's loop in its purple, and the walk on, from `from` when given. So off campus it draws from 정문, and the toast says "정문에서 …까지 길 안내".
- **The lead's room.** The same room comes after every card lead: a place's round, a group's, or a person's face.
- **The building line.** A 식당's and a 공부공간's kicker is the kind alone ("식당 · 학식", "공부공간"). Their place line is the building's number and name, "85동 수의과대학" (`buildingLine`).

## Acceptance

- [x] The server's place card has no strong fact, says "정문에서" off campus and the start it measured from, and its shuttle detail has no icon (`place-card-here.unit`, `place-card.unit`, `place-card-shuttle.unit`).
- [x] Guides carry `from` and `ride` (`place-card-shuttle.unit`, `place-card-here.unit`, `quest-way.unit`, `way-shuttle.unit`).
- [x] The app draws every fact at one weight, and a detail line small on one line. It leaves the same room after every lead, keeps a guide's start and ride, and slices the shuttle's loop forward (`card-facts-one-weight.unit`).
- [x] 식당 cards have the kind alone above and "63동 학생회관" as the place line (`dining-adapter.unit`).
- [ ] On the phone, through the preview, for the app's part: the lines' weight, the detail line, the Friend card's room, the 식당 and 공부공간 cards, and 길찾기 by the shuttle. The server's words come after a Release.

## Comments
