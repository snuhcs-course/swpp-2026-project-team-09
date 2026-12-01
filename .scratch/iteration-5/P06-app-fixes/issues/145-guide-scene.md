# 145: A guide's scene opens low, its marks are the map's one mark in the guide's rose, and its camera leaves the User out

Status: in-progress
Blocked by: nothing.

Native files: none. Migrations: none. Releases: the app (an OTA update).

## What was wrong

- The user's decision of 2026-12-01 (`notes-ko/handoff/guide-structure`, 가안: layer + card + scene) and his height rule of the same day:
  - The scene (an item open) always opens LOW, whether its step has a place or not. A height set by hand stays while that item is open; the next item opens low again.
  - The list opens at the MIDDLE, kept as one named value.
- Ticket 120 (#914) opened a step without a place at the middle. That rule changes here.
- The scene's marks were the guide's own pins (`MapTutorialStep`): the shown step large with a ring, the others alike, each with its name under it. Every other mark on the map is the one mark part since P06-128 to P06-131.
- The camera fitted the User too, unless the item left them out, so a User far from campus pushed the item's places into a corner.

## What changes

- Heights:
  - An item and each of its steps open low.
  - A height set by hand stays across the item's steps, and goes with the item.
  - The list opens at `LIST_LEVEL` (middle).
  - At low, a step without a place shows the sheet's head, the step tabs and the step's first line.
- Marks, on the answer's numbered mark (`MapAnswerMark`, `kindTone.guide`, the guide's rose):
  - The shown step: the chosen mark (`MapMark` at `chosen`, with its halo), holding its number, with the answer's pick label: a 2-point rose edge, the place's name, and under it in the muted grey the hours (the step's clock chip), else its building line.
  - Every other step: the pale candidate of 24 with its number, and no label.
  - A step without a place shows no chosen mark: every mark is dimmed (`mapMark.dimmed`, 45%).
  - A spot: the same, the spot shown chosen with its label, the others pale.
- The label's side, by room: right, else left, else above, at the camera the map stands at. It never goes under the sheet's low height or off the screen (`placeLabels`).
- A pick label's second line can be the muted grey (`AnswerLabel.quiet`), for a line that is not the pick's own time.
- Friends are not drawn while a scene is open, only the User's own dot. This is already so on Main (`guidedView`); it is pinned by `tutorial-guide.integration`.
- The camera fits the item's places alone, over the low sheet, and leaves the User out.

## Was / now

| | Was (#914, ticket 120) | Now |
|---|---|---|
| A step without a place | opened at the middle | opens low: the head, the step tabs and its first line |
| A step at a place | low | low |
| The list | middle | middle (`LIST_LEVEL`) |
| The scene's marks | the guide's own pins, each named under it | the map's one mark in rose: chosen with its label, the others pale and numbered |
| The camera | the places and the User, over the height the step opened at | the places alone, over the low sheet |

## Acceptance criteria

- [ ] `guide-step-height.integration`: a step without a place opens low; the rule of 120's tests is changed with a was/now comment. Fails before.
- [ ] `guide-scene-marks.integration` (new): the shown step's mark is the chosen rose mark with its label (name, then hours or building line), the others pale and numbered without labels; a step without a place dims them all; a label takes the left where the right has no room. Fails before.
- [ ] `guide-fit-insets.unit`: the fit's points are the item's places, without the User. Fails before.
- [ ] Swept: the tests that read the guide's pins (`tutorialStep:`).
- [ ] Whole `mobile` lint, prettier and tsc on the tree merged with `origin/5.0/Main`.
