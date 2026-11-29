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
  - It looks like a 파티's pin with a red dot whose centre lies on its outline at the upper right, a round's or a pill's alike: 13 dp, a 2 dp white border, in the red of 오늘's count (`color.danger`), with no glyph (the user's decision of 2026-11-30, "가안 · 남색 후광 + 붉은 점"). This is `asks` on the place mark and the look, drawn by `MapMarkBadge` in the marker's picture, so it always shows.
  - While the map rests, a halo breathes around it in the mark's own colour: an outer glow of a clear box the size of the mark's look, measured from its marker picture (`markBox`), so a round mark has a round glow and a named tag a pill hugging it, whatever the name's length. As an outer shadow it is drawn only outside the box, never over the mark or its words. It reaches about 11 dp past the edge and breathes over 2.6 s (scale 1 to 1.08, opacity .55 to 1, each half eased). It is the shared `AskingHalo` (design system) in `AskingLayer`, a layer over the everyday map placed from the camera at rest. It fades out in 150 ms when a finger moves the map or the app moves the camera, and back in 250 ms at the next idle, or 1.5 s after the last move when no idle comes (a pan put back where it was has none). It takes no touch and stays still when the phone asks for less motion.
  - Any mark that asks for an answer can use the halo and the dot (`asks`, `askingMarks`); nothing in them is the invitation's own.
- **A mark newly posted for the User** (`fresh`, an interest mark) takes the same look, by the user's decision of 2026-11-30 ("가안 · 붉은 점 (초대와 같음)"): the red dot at the upper right and the halo in its kind's colour, and no "!" is drawn anywhere. A pin whose count stands at its upper right has the dot at its upper left, so that the count stays readable. A group's or merged events' mark from far away (the "overview" level) keeps its dot and has no halo. Opening the mark's items takes the dot and the halo away, as it took the "!".
  - Its press selects its card, which opens the invitation as its address did.
  - An invitation whose next step has no place stays unmarked, as before.
- **Where two marks meet:** an invitation's mark stands apart from the place groups, as its card already did. It is never merged into a group with the User's own Quest at the same place, since its press must open the invitation. The two pins stand at one point, the invitation's drawn after the others. Its pin keeps the dot at every zoom. So the decided rule for a far-zoom group (one red dot, no halo) has no case today, and none is drawn.
- **After an answer:** the invitation leaves the received list, so its card, dot and halo go together.

## Acceptance criteria

- [x] The card's when, where and who, for a 파티 others run and the User's own; 시간 미정 and no place; more than three others; no who for a Quest taken alone; 파티 열기 and 참여하기 kept. (`quest-card-lines`, new; fails on Main.)
- [x] A received invitation stands at its next step's place with `asks`, and one without a place stays unmarked; `asks` makes a picture of its own. (`quest-card-lines`, new; fails on Main.)
- [x] The cards' old lines updated. (`map-adapter-places`, changed.)
- [x] The dot on the outline at the upper right with no "!", the fresh "!" kept; the halos at the projected marks while the map rests, faded while it moves and back at rest; none before the first rest or once answered; the rest after an idle and 1.5 s after a finger with no idle. (`asking-mark`, new; the dot fails on Main.)
- [x] A mark newly posted has the red dot and a halo in its kind's colour, no "!"; the dot at the upper left beside a count; no halo for a group or merged events from far away. (`asking-mark`, new cases; fail before.)
- [x] The halo follows the mark's measured box and is drawn outside it; it comes back after a move with no idle. (`asking-mark`; fail before.)
- [ ] The halo's centre on the mark's centre at several zooms and after pans, on the emulator.
- [x] No native file changes; lint, format and types pass for all of `mobile`.

## Comments

### Agent usage (2026-11-30)

- Agent time: about 80 minutes in one session, an estimate from its turn timestamps between 2026-11-29 23:30 and 2026-11-30 02:20 KST. It includes a few minutes of the menu-head gap (ticket 23) done in between.
- Tokens: input 98.8 M, of which cache reads 98.49 M and cache writes 0.31 M (uncached 478); output 0.13 M. No subagents.
