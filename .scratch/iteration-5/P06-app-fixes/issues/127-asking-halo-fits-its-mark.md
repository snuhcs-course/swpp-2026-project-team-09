# 127: The breathing halo keeps its mark's shape, a named tag's capsule as much as a round

Status: ready-for-human

Native files: none. Migrations: none. Releases: an app OTA update only.

## What happens now

The app owner's phone on 2026-11-30: a 파티 mark at the `names` level, a navy capsule with its name ("[Alpha]") and the red dot at its upper right, had a halo that "does not fit the shape": it read as a soft shape off the capsule, wider than it at the left, thin at the right and below.

The halo (`AskingHalo`, `mobile/src/design-system/asking-halo.tsx`) is an outer shadow around a clear box the mark's size, drawn over the map by `AskingLayer` from the boxes `use-things.ts` computes. It breathed by scaling the whole box from 1 to 1.08 about its middle. A scale grows a box by a share of its size: 1.28 out of every side of a 32 round, but for the named tag's capsule, 97 wide and 32 high, 3.88 out of each end against 1.28 out of the top and bottom. A clear band opened between the capsule's ends and its glow, and the glow stopped following the capsule. A group's pill (70 wide) did the same, by 2.8 at its ends.

What is not wrong, checked before the change:

- The box's size and centre. On the emulator (`SNUNow_Sessions`, every place mark made to ask in a local-only build) the halo boxes the layer placed matched the marks to about a pixel: a round of 32.19 and the named tag "물리 실험" of 96.95 × 32.19, both centred on their places.
- The camera the halos are placed from. A round 200 dp from the map's centre had its halo on it to a pixel.
- The owner's picture, measured along the capsule's middle row and column: the glow's clear box is centred on the capsule to within about 1 px, and is wider than it by about 15 px and higher by about 4 px. That is the scale at part of its breath, not a shifted box.

## What changes

The halo breathes the same distance out of every side: its box grows from 0 to 1.28 at each side (a 32 round's growth at 1.08, as before), with its corners kept half its height. Opacity breathes as before; it stands still at the same point while the phone asks for less motion.

| Form with a halo                                      | Box (size, centre)                 | Was: growth out of ends / top and bottom | Now         |
| ----------------------------------------------------- | ---------------------------------- | ---------------------------------------- | ----------- |
| Round, near (32)                                      | right, picture less margin and dot | 1.28 / 1.28                              | 1.28 / 1.28 |
| Round, far (24)                                       | right                              | 0.96 / 0.96                              | 1.28 / 1.28 |
| Named tag at `names` (97 for "물리 실험")             | right, its width follows the name  | 3.88 / 1.28                              | 1.28 / 1.28 |
| Named tag at the widest name (120 + icon and padding) | right                              | about 6 / 1.28                           | 1.28 / 1.28 |
| Group pill standing on its tail (70)                  | right, `groupPillBox`, lifted      | 2.8 / 1.28                               | 1.28 / 1.28 |
| Merged events (a round picture)                       | right                              | as a round                               | 1.28 / 1.28 |

A count does not change a mark's box (it is drawn out of the box, inside the picture's margin), and the dot's room is taken off every side of a mark that sits on its middle, so neither changes the table.

Checked on the emulator after the change, in a local-only build where every place mark asks: the named tag "물리 실험" at the `names` level, the halo at its still breath (0.77 out). Along the capsule's middle row and column, the clear band between the white ring and the glow's darkest line is 3 px at the left and top and 1 px at the right and bottom, so the glow hugs the capsule to within a pixel on every side. Before the change, the same still breath stood 2.33 dp (6 px) off each end and 0.77 dp (2 px) off the top and bottom.

Not changed: the glow is drawn over the map, so it lies over the part of the red dot that stands out of the mark (visible in the owner's picture). The halo's colour and the dot are being redesigned with the map-marks system (P06-128), so that is left to it.

## The halo only for a mark that asks (second commit)

The user's decision of 2026-11-30 on the map-marks proposal's last open choice: the breathing halo is drawn only for a mark that waits for the User's answer (a received invitation, `asks`, alone or among a pill's things). A mark newly posted for the User keeps its red dot and gets no halo. `askingMarks` in `use-things.ts` drops its "or fresh" half and with it the far-away rule for groups and merged events, which only that half used. The dot's rules and the halo's colour (`inkOf`) are unchanged.

| Mark                                        | Was                                              | Now            |
| ------------------------------------------- | ------------------------------------------------ | -------------- |
| Fresh mark, `pins` and `names`              | red dot + halo                                   | red dot        |
| Fresh mark, `overview`                      | red dot (+ halo unless a group or merged events) | red dot        |
| Received invitation at a place or in a pill | red dot + halo                                   | red dot + halo |
| Answered invitation                         | neither                                          | neither        |

The comments that still said a red "!" (`marker-looks.tsx`, `event-merges.ts`, `use-things.ts`) or a halo on a fresh mark (`interest-marks.ts`, `interest-marks.unit`) and the mobile README's sentence on interest marks now say a red dot.

## Acceptance

- [x] A halo grows the same 1.28 out of every side of a round, a far round, a named tag's capsule and a group's pill, and is its box again at the end of the breath (`asking-halo.unit`, failing before: 3.88 at a capsule's ends).
- [x] Still, a halo is the mark's shape: the same reach on every side, corners half its height (`asking-halo.unit`, failing before).
- [x] A named tag's halo box is its capsule, centred on its place (`asking-halo.unit`).
- [x] The boxes of today's rounds and pills, the layer's placing and its rest stay as they were (`asking-mark.unit`).
- [x] A fresh mark keeps its red dot and has no halo at `overview`, `pins` and `names`; a mark that asks has both; an answered invitation has neither (`asking-mark.unit`, failing before at `pins` and `names`).
- [ ] The owner sees the named tag's halo hug the capsule on the phone after the OTA update.

## Comments

### Agent usage (2026-12-01)

- Agent time: about 1 hour in one session (an estimate), half of it on the emulator measuring the halo before changing anything.
- Tokens: an estimate, since the session reports only its context, about 260k at the end. Input about 15M, of which about 14M cache reads and about 0.4M cache writes; output about 50k. No subagents.
