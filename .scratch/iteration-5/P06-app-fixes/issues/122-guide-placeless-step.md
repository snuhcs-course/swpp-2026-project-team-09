# 122: A step without a place dims the item's other numbers

Status: in-progress
Blocked by: 121 (#PR of 121), which makes the chosen number the meal answer's pick.

Native files: none. Migrations: none. Releases: the app (an OTA update).

## What was wrong

- The user's phone pictures of #854 (2026-11-30): at 학생증's online step, which has no place, the map still drew another step's number at full strength, as if it were the place to go.
- The approved design (`notes-ko/handoff/guide-final-design`, section 3, scene 3): at a step without a place the item's other numbers are dimmed and the map does not move; they come back when a step with a place is shown.

## What changes

- While the step shown has no place, every numbered mark of the item is drawn faded (the answer's faded strength, 0.45) without its name under it, and no mark carries the chosen label.
- The camera does not move: it fits the item's marks once as the item opens, not as its steps change.
- A step with a place brings the numbers back at full strength, the chosen one with its label.

## Acceptance criteria

- [ ] `guide-placeless-step.integration` (new): 금융 학생증's 모바일 dims marks 1 and 2 without their names and keeps the camera; 발급 brings them back with the chosen label. Fails before.
- [ ] Whole `mobile` lint, prettier and tsc on the tree merged with `origin/5.0/Main`.
- [ ] Emulator pictures of the placeless step.

## Comments
