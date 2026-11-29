# 96: Several kinds at one place are one pill split into their colours, on a white tail

Status: in-progress
Blocked by: nothing.

Native files: none. Migrations: none. Releases: the app (an OTA update).

## What was wrong

- The user (2026-11-30), on his phone at 74동, where a restaurant and a study space stand at one building: the mark is one navy pill with white icons and the building's name, with no tail, so it reads as neither kind and does not point at the building.
- A building pressed on the map is marked with a navy round, drawn on top of every mark: at a building with a mark in it, a blank navy round covered the mark.

## What changes

The user's picture: `.scratch/iteration-5/notes-ko/handoff/group-mark/index.html` (the summary box and the drawing marked as the proposal; the folded alternatives are not built).

- The pill is split into the kinds' own colours (식당 red, 공부 teal, 파티 navy: the colours the single marks use), in the app's order of kinds (`PLACE_KINDS`), each part with its icon in white, parted by thin white seams, inside the white ring of 2 on the map dot's shadow. Four kinds or more: three coloured parts and a white end part "+N" in navy. No name at any level.
- A white tail at the pill's foot, 8 by 6 as a single pin's, runs on from the ring; the mark stands on the tail's tip. The tail's colour is one token (`markTail`), so that the single pins can follow it if the user decides so (open: the drawing recommends keeping their own colour).
- Selected: 1.18 times larger and the selected pin's ring (`halo.selected`), as a selected single pin.
- Faded, fresh and asking: the badge's red dot sits on the pill's outline at the upper right; the breathing halo takes the pill's shape and stands around the pill, lifted from the place by the tail. A received invitation among the place's things carries the dot and the halo on the pill.
- The pressed building's round is drawn under every mark, and not at all where a mark stands in the Place.

## Acceptance criteria

- [x] `building-press.integration`: a press on a building with a mark in it draws no round over it. Fails before.
- [x] `pressed-place-mark.unit`: the round stands under the marks; none where a mark stands within about 5 m.
- [x] `map-tag.unit`: the parts' colours and order, the white tail, far size, the selected size and ring, "+N", no name.
- [x] `marker-looks.unit`: the group's look is named with its red dot and stands on its tip.
- [x] `asking-mark.unit`: an invitation among a place's things gives the pill its halo; the halo is lifted by the tail.
- [ ] Checked on the phone in the preview build.

## Comments

### Agent usage (2026-11-30)

- Agent time: about 2 h 10 min in one session (03:28–05:40 KST), an estimate. About half of it was waiting on the machine (load 35–60): a frozen sessions emulator that was restarted, and test runs. Part of the time went to P06-92's card, which turned out to be #845's and was dropped.
- Tokens, an estimate (the app reports no totals): input about 60 M, nearly all of it cache reads (about 58 M) with about 1.5 M cache writes; output about 0.15 M. No subagents.
