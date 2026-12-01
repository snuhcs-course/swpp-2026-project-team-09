# 139: A 파티's time card never draws the 파티 as its own overlap

Status: ready-for-human
Blocked by: nothing.

Native files: none. Migrations: none. Releases: the app (JavaScript, over EAS Update).

## What was wrong

The user's phone (preview build, 2026-12-01): a press on a 파티 row of the everyday map's Quest list opened that 파티's scene, and its time card drew the 파티's whole span, 17:00–18:30, as an overlap. The scene's band is drawn over the User's own day (`ownDayOf` → `fixedOnDay`), and that day held every Quest of the User's, this 파티 among them. So the 파티 ran into itself. The fault is on `5.0/Main`, where the overlap is a red bar; PR 901 only draws it as a hatch.

## What changes

- `fixedOnDay` (`features/assistant/booking-day.ts`), which builds the User's day for every time card the app draws itself, takes the Quest the card is of (`itself`) and leaves out every step of it.
- `ownDayOf` moves to `features/party/party-scene.ts` and passes the 파티's Quest. `SceneFrame` takes `questId`: the User's own scene passes its Quest, the recruiting scene its Quest, and the invitation its card's Quest.
- Another Quest at the same time, and a Class under a 파티 the User has not joined, still overlap.

## Acceptance criteria

- [x] `party-scene-own-day.unit` (new, red first): no overlap for the User's own 파티; an overlap for another Quest at the same time; an overlap for a 파티 not joined over a Class; every step of a two-step 파티 left out; `fixedOnDay` leaves out the Quest it names.
- [ ] Checked on the phone after the Release.

## Comments
