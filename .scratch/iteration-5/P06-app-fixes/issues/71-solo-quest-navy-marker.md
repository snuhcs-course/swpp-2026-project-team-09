# 71: A 퀘스트 held alone is a navy round like a 파티's, told apart by its flag

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for review)
Blocked by: None.

Native files: none. Releases: an app OTA update only.

## What happens now

Since P06-61 (#779), a 파티 and a 행사 are bold navy rounds on the map, and a group of kinds at one place is a navy capsule with a white ⚑ for a 퀘스트 in it.

- **The look.** A 퀘스트 held alone (`features/map/adapter.ts`, `place: alone ? 'quest' : 'party'`) is still A04's light tag (`LightTag` in `mobile/src/design-system/map-tag.tsx`): glass, see-through at 70% (`QUEST_OPACITY`), a navy rim at 16% (`TAG.questRim`), a lighter shadow, 26 across.
- **Hard to see.** On the map it weighs less than a 파티 next to it.
- **Two flags.** Inside a group the same 퀘스트 is a white ⚑ on navy, alone a navy line ⚑ on glass.

## What to build

The product owner decided on 2026-11-29: a 퀘스트 held alone takes the 파티's bold look and is told apart by its icon only.

1. **퀘스트.** As a 파티 is: a solid navy round (`color.snuBlue`) of 28 inside a white ring of 2, 32 across, with the white `flag` icon of 16, on `shadow.dot`.
2. **From far away**, a round of 20 inside the ring, 24 across, with an icon of 12, as a 파티's.
3. **With a name**, the 파티's capsule with the name in white after the flag. **Chosen**, the 파티's soft navy ring (`halo.selectedTag`).
4. **Code.** `isBoldKind` takes in `'quest'`, and `BoldTag` draws it solid as a 파티. `QUEST_OPACITY`, `styles.quest`, `TAG.questRim` and the 퀘스트's branches in `LightTag` go, since nothing else used them; `LightTag` is left to 내 일정 (`private`).
5. **Kept as they are.**
   - The faded "오늘 행사" interest marks (50% and 75%, `map-mark-badge.tsx`).
   - Friends' markers, `stale` (45%) and `faded` (55%).
   - 내 일정's light tag, the campus services' pins, a group's capsule and card head, and every other component.
   - No new colour or size: the 파티's tokens and `TAG.bold`.

## Checked

- **A group.** `map-group-pin.tsx` already drew a 퀘스트 as a white ⚑ on its navy capsule; it uses only `TAG.bold` and the shared bold styles, nothing of the 퀘스트's light look.
- **Pictures.** The native map captures each look with a margin of 12 (`IMAGE_MARGIN`). The 퀘스트's round of 32, its shadow of 4 and the chosen ring of 4 fit, as a 파티's do. The picture's key is the kind, so the new look gets its own picture.
- **Touch.** The marker is larger than before (32 for 26), so its press area does not shrink.

## Acceptance

- [ ] A 퀘스트 is a navy round in a white ring, 32 across from close and 24 from far away, on `shadow.dot`, not see-through (unit tests, failing before).
- [ ] A 퀘스트's flag is white (unit test, failing before).
- [ ] The marker and map tests still pass.

## Comments

### Agent usage (2026-11-29)

- Agent time: about 40 minutes, an estimate. One session in its own worktree, from 17:40 to about 18:20 Korea time: the code, the tests, the ticket, two mock app bundles, the emulator shots and the pull request. The bundles, the installs and the emulator's boot are about 15 minutes of it. The orchestrating session's time is not counted here.
- Tokens, this session alone (no subagents), up to this entry: input 164 uncached, with 8,314,263 read from the cache and 141,995 written to it; output 32,258.
