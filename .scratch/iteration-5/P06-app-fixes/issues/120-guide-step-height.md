# 120: A guide's step opens low at a place, middle without one

Status: in-progress
Blocked by: nothing; built on 119's branch only for its order in the series (no code of 119 is needed).

Native files: none. Migrations: none. Releases: the app (an OTA update).

## What was wrong

- The user's phone pictures of #854 (2026-11-30): a step at a place opened the sheet at the middle height, which covered 60% of the map with only a name and a link, and left the sheet's bottom empty.
- The approved design (`notes-ko/handoff/guide-final-design`, section 3, scene 2): at a step with a place the sheet stands low and the map leads; scene 3: a step without a place opens at the middle, to read its rows.

## What changes

- The sheet opens at the low height for a step with a place (its own, or the spot shown's) and at the middle height for a step without one, for the kinds to choose, and for the list. The low height stays the one fixed for every sheet.
- A height the User set by hand (a drag, or the grip's screen-reader steps) is kept while he moves between the steps of the same item; opening another item, or the list, starts again from the rule.
- What the low sheet shows first: the place's name, its building line and its chips, then the rest (a link, the spots, the rows), and the paragraphs last. A step with spots keeps its chips after its spots, since they are the shown spot's.
- The camera fits all of the item's numbered marks (the chosen kind's steps and their spots; every kind's places while a kind is to be chosen) between the top and the sheet at the height the item opens at.

## Acceptance criteria

- [ ] `guide-step-height.integration` (new): 노트북 대여 opens middle at 신청 and goes low at 대여; a height raised by hand stays across its steps and not into the next item; 분실물센터 opens low; 행정관 셔틀's name, building line come before its paragraph. Fails before.
- [ ] `guide-fit-insets.unit`: the low fit leaves the low sheet's room.
- [ ] Whole `mobile` lint, prettier and tsc on the tree merged with `origin/5.0/Main`.
- [ ] Emulator pictures of a low step and a middle step.

## Comments
