# 16: A small map opens at its place, with no frame of the campus first

Parent: [A04 spec](../spec.md)
Status: ready-for-human
Blocked by: none.

Native files: none. Releases: an app OTA update only.

## What happens now

Asked by the user on 2026-11-29 from his phone: 파티 → 초대 → a received invitation's "교수회관 근처 ›" opens the place's sheet, whose small map shows the whole campus with the mark for a moment, then jumps to the close view of the place.

- Cause: a map can only open on the campus. `types.ts` says a map opens on the middle of its bounds at the lowest zoom, and the native module takes no camera to start at. The sheet's `PinMap` mounted the map there and moved it to the place on its first rest (`onCameraIdle`), so the first frames were the campus.
- The same pattern opened two more maps: the place picker (`PlaceMapScreen`, on the User where they are on campus) and the private zones' map (`ZoneMap`, the same).

## What changes

- `OpeningMap` (`map/opening-map.tsx`): a map that opens at a camera of its own is moved there once ready. Until it rests there, the map's box is covered in its own colour, at the same size, with no layout shift. A move whose rest never comes shows the map after 1.5 s. The owner hears the map's rests from where it opens on.
- `PinMap`, `PlaceMapScreen` and `ZoneMap` are drawn with it.
- Swept, and left as they are:
  - The room's place and a Sub Quest's place open the same `PinMap` sheet, as does a 파티 post's place.
  - The event sheet's place and the tutorial's places move the main map, which stays mounted. Its `goTo` glides from where it rests, a move the User sees on purpose, not a jump from a first frame.
  - The main map on a cold start opens on the campus, its everyday view.
  - The map check screen is a developer screen.

## Acceptance criteria

- [x] The invitation's place sheet shows nothing of the map until it rests at the place, with one move to it. (`map-opens-at-place`, new; fails on Main.)
- [x] A map with no place to open at shows the campus at its first rest; one ready at the place already shows with no move; a move whose rest never comes shows the map after 1.5 s; the owner hears the rests from where the map opens on only. (New.)
- [ ] On the emulator: the place sheet opens at the place with no frame of the campus.
- [x] No native file changes; lint, format and types pass for all of `mobile`.

## Comments

### Agent usage (2026-11-29)

- Agent time: about 35 min in this session (an estimate: 9 min of active turns, gaps over 5 minutes left out, and about 25 min waiting on the unit and integration runs), from the cause through the test, the fix, the sweep and the PR. The emulator check is counted in ticket 17's.
- Tokens: input 60 uncached, with 32,000 cache writes and 18,300,000 cache reads; output 21,000. No subagents.
