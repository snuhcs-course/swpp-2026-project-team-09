# 164: The guide is a layer: the 편의기능 tile turns it on and off, and the chip's ✕ is the same switch

Status: in-progress
Blocked by: nothing.

Native files: none. Migrations: none. Releases: the app (an OTA update); the main server already has `POST /tutorial/enable`.

## What was wrong

- The user's decision of 2026-12-01 (`notes-ko/handoff/guide-structure`, 가안: layer + card + scene): the guide was the one tile of the 편의기능 stack that said 열기 and turned the whole map into a mode, while 식당, 셔틀버스 and 공부공간 turn their marks on and off. Once the chip was closed, the guide was hard to find again.

## What changes

- The stack's 가이드 tile is a layer toggle like the other three: 가이드 ON / OFF, the guide's rose when on, a dot on the 편의기능 button while on.
- ON is the account's tutorial being on (`available` or `active`), OFF anything else. The tile's OFF and the chip's ✕ are one switch (`POST /tutorial/stop`); the tile's ON turns it back on (`POST /tutorial/enable`, new in the app's client). Turned off, the one-line hint says "편의기능에서 다시 켤 수 있어요".
- The chip "새내기 가이드 ›" stands at its place while the layer is on and opens the list; off, it is gone.
- The tile no longer opens the list: the chip is the way to the list.
- The guide's marks on the everyday map come in the next ticket (the layer's marks).
- A fault from the user's phone (2026-12-01), fixed here as the first open guide PR: he scrolled the list, pressed 노트북 대여 서비스 알아두기, and the item opened scrolled to the middle, since it shares the sheet's scroll view with the list. A quest and each of its steps now stand over the list as a layer of the sheet's content (`FrameCardProps.layer`, as a restaurant's menu over the meal list): each opens at its top, and ‹ puts the list back where it was scrolled.

- From the review (PR 951): a tutorial the main server keeps `finished` (every quest completed) stays `finished` whatever `enable` and `stop` do, so the switch could never turn on, and the guide could no longer be opened from the map. For such an account the layer is kept on the phone (`src/storage/guide-layer.ts`), off until the tile turns it on; the server is not changed.
- From the review (PR 951): picking a spot in a step (상담's 단과대) threw the sheet to its top, away from the spot's facts. The layer is the item and its step, not its spot.
- From the emulator (PR 951's pictures): after a switch, Android read the 가이드 tile as busy and disabled though the change had ended, since `busy` and `disabled` were left out rather than set false. Every key is now set.
- The ticket was 148 when the PR opened; 148 is PR 949's, so this is 164.

## Open

- "A new account starts with it on": an account the server's present rule makes eligible (`eligibleByDefault`) starts on. For every new account to start on, that rule must change on the main server; this ticket does not change it.

## Acceptance criteria

- [ ] `guide-layer-switch.integration` (new): a freshman's tile says ON and the chip shows; the tile turns it off (chip gone, hint, OFF) and on again (chip back); the chip's ✕ turns the tile OFF; a User not offered the guide starts OFF and the tile turns it on. Fails before.
- [ ] `guide-list-scroll.integration` (new): an item and each of its steps open at their top, and ‹ puts the list back. Fails before.
- [ ] `guide-layer-switch.integration`: a `finished` tutorial's tile starts OFF, turns the chip on, and the chip's ✕ turns it off. Fails before.
- [ ] `guide-list-scroll.integration`: a spot picked in 상담's 단과대 step leaves the sheet where it was. Fails before.
- [ ] `guide-layer-switch.integration`: once the change ends, the tile's state is `{ checked, busy: false, disabled: false }`. Fails before.
- [ ] Swept: `tutorial-guide-tile.integration` (the tile opened the list), `tutorial-pill-away.integration` (the hint's words), `layers.integration`, `tutorial-list.integration`, the mock and server tutorial clients.
- [ ] Whole `mobile` lint, prettier and tsc on the tree merged with `origin/5.0/Main`.
- [ ] NEEDS PHONE: the tile and the chip switch together on the phone.

## Comments
