# 50: A time set by hand on the time card may run into the User's own items, and the card says so

Parent: [P01 spec](../spec.md)
Status: ready-for-human (drafts; the user checks on his phone before review)

Blocked by: none. Two PRs: the main server (the overlap as data) and the app (the card goes on and says it).

Native files: none. Releases: the main server, then an app OTA update.

## What happens now

The user, 2026-11-30: "우리가 시간 카드에서 시간을 조절할 때, 우리의 남은 일정과 침범하지 않도록 만들었잖아. 이것을 허용하되 고지하는 식으로 하는건 어떠려나? 너무 자유도가 없는 것 같아서. 때로는 수업을 한 10분 늦게 가는 것을 생각할 수도 있긴 하잖아." and "시간 카드는 바로 작업해줘. 공용으로 쓸테니 바로 전체에 적용되길 기대할게".

Three things stop the time card at the User's own items:
- The meal band's range (`mealBounds`) runs between the asker's items.
- The app's folded track stops 15 minutes past them.
- A window fixed into an item leaves less than the shortest meal, so the server answers none.

## What changes

- **Server:** one shared `cutByWindow` (`free-time/hand-overlap.ts`). A window the User fixed cuts the asker's own items where it covers them; a Friend's items are never cut.
  - It runs where left-out Classes do (`askerItems`), so the meal, meet, and study planners read the cut day.
  - The band answers `overlap: { text, minutes, side, itemId }` from one formatter: "수업에 10분 늦어요", "수업에서 10분 일찍 나와요", "수업 시간과 40분 겹쳐요", the larger first.
  - The lanes still draw the items whole.
  - The meal's range runs over the time the meal is served.
  - An answer with no window, the Assistant's own, is unchanged.
- **App:** the track goes past the User's own items. The span's part over one is drawn in the warning colour, and one see-through line under the bar is the server's `overlap.text`.

## Acceptance

- [x] The cut, the words, and the meal's range (`hand-overlap.unit`, `meal-hand-overlap.unit`, new).
- [ ] The app's track, drawing, and line (app PR).

## Comments
