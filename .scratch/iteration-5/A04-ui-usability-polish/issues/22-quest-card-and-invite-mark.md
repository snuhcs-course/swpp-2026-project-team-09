# 22: The map's Quest card says when, where and who; a received invitation is marked on the map

Parent: [A04 spec](../spec.md)
Status: ready-for-human
Blocked by: none.

Native files: none. Releases: an app OTA update only.

## What happens now

The user's decisions of 2026-11-29 ("파티 화면 결정 정리", 3 가 and 4 가):

- A press on a 파티's or a Quest's mark on the everyday map opens the shared card with its name and a single line: an open 파티's "오늘 17:40 301동 앞에서 출발", or a Quest's time and place.
- A received invitation has no mark on the everyday map; only an address opens it.

## What changes

- **The card's lines** (`features/map/card-lines.ts`, for the User's own and another's):
  - when: the next step's day and time, or 시간 미정;
  - where: its place, or nothing;
  - who: the others' names, up to three, then "외 N명", and the Holders over the Quest's capacity ("김민준, 최유나 · 3/6명"); nothing for a Quest taken alone.
  - Its name, its buttons and a 비공개 파티's line about 활성화 stay. "일정 보기" waits for the scene.
- **A received invitation's mark** stands at its next step's place (`nextSubQuest.place`):
  - It looks like a 파티's pin with a red "!" at its upper left, in the red of 오늘's count (`color.danger`). This is `asks` on the place mark and the look, drawn by `MapMarkBadge`.
  - Its press selects its card, which opens the invitation as its address did.
  - An invitation whose next step has no place stays unmarked, as before.
- **Where two marks meet:** an invitation's mark stands apart from the place groups, as its card already did. It is never merged into a group with the User's own Quest at the same place, since its press must open the invitation. The two pins stand at one point, the invitation's drawn after the others.

## Acceptance criteria

- [x] The card's when, where and who, for a 파티 others run and the User's own; 시간 미정 and no place; more than three others; no who for a Quest taken alone; 파티 열기 and 참여하기 kept. (`quest-card-lines`, new; fails on Main.)
- [x] A received invitation stands at its next step's place with `asks`, and one without a place stays unmarked; `asks` makes a picture of its own. (`quest-card-lines`, new; fails on Main.)
- [x] The cards' old lines updated. (`map-adapter-places`, changed.)
- [x] No native file changes; lint, format and types pass for all of `mobile`.

## Comments
