# 13: The bottom bar slides down out of sight, and back up

Parent: [A04 spec](../spec.md)
Status: ready-for-agent
Blocked by: none. It follows [09](09-bottom-bar-ai-in-the-middle.md), whose middle raises the AI.

Native files: none. Releases: an app OTA update only.

## What happens now

Asked by the user on 2026-11-29, from their iPhone. Positions are as of `origin/5.0/Main` 342ecd0c.

- On the map, the bottom bar gives way while the answer frame or the friend panel takes the screen's bottom (`useHideTabBarOnMain`, `screens/shell/main-tab-bar.ts`). The bar then draws nothing (`return null`, `screens/shell/tab-bar.tsx`), so it vanishes and comes back at once.
- A press on the middle that raises the AI opens the conversation it goes on with, so the bar blinks out at that press.

## What to build

- The bar slides down off the bottom of the screen when it gives way, and slides back up when it returns, in about a fifth of a second.
- The room it leaves shrinks with it, so that what sits at the screen's bottom, such as the answer frame's card, follows it down with no jump at the end.
- With the phone's "reduce motion" on, it goes and comes back at once, as now.
- The map does not move: it is as high as the window already.

## Must not break

- Once it has slid away the bar is gone, as now: no tab can be found or pressed (`answer-frame-giving-way`).
- The tab tour and the toasts read the same "given way" as now.

## Acceptance criteria

- [ ] Giving way, the bar stays while it slides and is gone once the slide ends; returning, it is back at once and slides up; with reduce motion it goes at once. (Unit test, which fails before the change.)
- [ ] The slide on a phone with the mock build; the screens go to the user before the PR. (Emulator.)
- [ ] No native file changes; lint, format, and types pass on the app.

## Comments
