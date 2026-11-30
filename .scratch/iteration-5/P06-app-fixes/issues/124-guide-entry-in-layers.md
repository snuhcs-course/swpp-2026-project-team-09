# 124: The 새내기 가이드 is found again from the 편의기능 stack, with a compass, and 내 정보's row goes

Status: ready-for-human

Native files: none. Migrations: none. Releases: none.

## What changes

The user approved the guide design page on 2026-11-30 (section 1 나안, section 2 나안) and asked for 내 정보's row to go.

- The 편의기능 stack gains a fourth tile at its top, above 공부공간: the compass, 가이드 and 열기 in white, filled with the guide's rose as an ON layer is with its colour (`layer-tiles.tsx`). It is a button, not a toggle, and draws no dot under the 편의기능 button. A press closes the stack and calls the same `openList` as the pill. The button reads "편의기능 (식당 · 셔틀버스 · 공부공간 · 가이드)".
- The pill's ✕ says "편의기능에서 다시 볼 수 있어요" (still `HintLine`, four seconds, no button).
- The design system has a `compass` icon. The pill, the tile and the list's head draw it; 퀘스트 keeps the flag.
- The guide has its own colour, the user's choice on the proposal's section 5 (가안): a rose, `#C2357F`, on the soft `#FCE8F1`. It is one pair in `tokens.ts` (`guideRose`), behind `tutorialTone` and `tutorialCategoryTone`. The pill's round is the soft rose with the compass in rose, the tile is filled rose, and the list's head is rose. No navy outline remains.
- 내 정보's 새내기 가이드 row is removed, with what only it used: `tutorial-row.tsx`, `use-asked-list.ts` (`LIST_ADDRESS`, `useAskedList`), `useBringPillBack`, `TutorialFlow.bringPillBack`, and the app client's `enableTutorial` (client, mock and server client). The main server's `POST /tutorial/enable` stays.
- `useGuideGivesWay` loses #854's `closeUnder` and `closeScenes`. They let the list open over a 파티's scene from 내 정보. The tile shows only on the everyday map, with no frame, card or scene, and a reply opens the guide only from the frame on screen, which a recruiting scene always hides, so nothing else can open the guide over a scene.

## What brings the pill back

Nothing, now. Only 내 정보's 보기 called `enableTutorial`. Once ✕ puts the pill away, the guide opens from the tile or from a reply that names it, and the pill stays away.

## Acceptance criteria

- [x] The tile stands at the top, says 열기, closes the stack and opens the list on its first category, and adds no dot.
- [x] The tile opens the list for a User not offered the guide, after ✕, and after a first read that failed.
- [x] The hint says "편의기능에서 다시 볼 수 있어요".
- [x] The pill and the tile draw the compass.
- [x] 내 정보 has no 새내기 가이드 row.

## Comments

### Agent usage (2026-11-30)

- Agent time: about 1 hour 15 minutes, in one session (an estimate).
- Tokens: the context window held about 273k tokens at the end (203k of them messages). The session does not expose the cumulative input and output split, nor its cache reads and writes, so those are not recorded here. No subagents ran.
- PR 907. Emulator pictures: the stack with four tiles, the tile opening the list, and 내 정보 without the row.
