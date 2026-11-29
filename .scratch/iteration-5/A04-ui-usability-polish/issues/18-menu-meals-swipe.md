# 18: The 메뉴 screen's meals swipe sideways, as the 파티 tab's tabs do

Parent: [A04 spec](../spec.md)
Status: ready-for-human
Blocked by: none.

Native files: none. Releases: an app OTA update only.

## What happens now

Asked by the user on 2026-11-29: the 메뉴 screen (opened by 메뉴 보기 on a restaurant's card) draws 아침, 점심 and 저녁 as the 파티 tab draws 찾기, 내 파티 and 초대, but on the 파티 tab a sideways swipe moves between the tabs, and on the 메뉴 screen it does not ("이것만 수정해줘").

- The bar is the design system's `SegmentedTabs` on both. The 파티 tab's swipe was its own `TabSwipe`, inside `party-screen.tsx`, and the 메뉴 screen had none.

## What changes

- `TabSwipe` moves to `navigation/tab-swipe.tsx`, for every bar of `SegmentedTabs`, with its tabs and its gesture's test id given. Its rules are the 파티 tab's: the next tab on a swipe left, the previous on a swipe right, no further than the ends, the left edge left to the edge's back, a scroll up or down left to the list, and a sideways scroller inside taking its own swipe first.
- The 파티 tab draws with it, unchanged.
- The 메뉴 screen draws with it. A press on a meal still works, and the underline follows the meal either way. Each meal keeps its own scroll place, and a meal not yet seen opens at its top. `FullScreenPanel` tells its body's scroll to a screen that listens (`onScroll`).
- Nothing else on the screen changes.
- Swept: `SegmentedTabs` is drawn by these two screens only. 행사, 퀘스트, 내 파티's filters and the friend panel use `ChipRow`, a row of filter chips; 알림 and the room have no tabs; the tutorial's guide has its own chips.

## Acceptance criteria

- [x] A swipe left and right moves between the meals, no further than 아침 and 저녁, and a swipe from the left edge changes no meal. (`menus-screen`, new; fails on Main.)
- [x] Each meal keeps its scroll place; a meal not yet seen opens at its top. (New; fails on Main.)
- [x] The 파티 tab swipes as before. (`swipe`, unchanged.)
- [ ] On the emulator: the meals swipe, and the day strip above still scrolls sideways on its own.
- [x] No native file changes; lint, format and types pass for all of `mobile`.

## Comments

### Agent usage (2026-11-29)

- Agent time: about 45 min in this session (an estimate: 13 min of active turns, gaps over 5 minutes left out, and about 30 min waiting on the unit and integration runs), from the survey of the tab bars through the tests, the shared swipe and the PR. The emulator check is not in it yet.
- Tokens: input 70 uncached, with 36,000 cache writes and 22,500,000 cache reads; output 23,000. No subagents.
