# 121: The chosen numbered mark carries the two-line label

Status: in-progress
Blocked by: nothing.

Native files: none. Migrations: none. Releases: the app (an OTA update).

## What was wrong

- With a quest's guide open, the step shown was a larger round with its name in the map's own text, as every other numbered mark: nothing on the map said what the place was for beyond its name, while the sheet below told it.
- The approved design (`notes-ko/handoff/guide-final-design`, section 3, scene 2): the chosen number takes the meal answer's two-line label, the place's name and then its opening hours (else its building line); the other numbers keep their one-line name.

## What changes

- The step shown, when it stands at a place, is drawn as the meal answer's pick: its numbered round in the guide's navy with the answer's label beside it (`MapAnswerMark`, `AnswerLabel` tone `pick`), the place's name, then the step's clock chip (its hours) or else its building line.
- The other numbered marks keep their look and their one-line name under them.
- A press on a numbered mark goes to its step, as since #854: the label moves there, and the camera does not move, since it fits all the item's marks once as the item opens.

## Choices the design leaves open

- "Opening hours" are the step's chip with the clock icon, the one the sheet shows with a clock; a step with none shows its building line.
- The round loses #854's soft ring around the shown number: the pick's round is the meal answer's own.

## Acceptance criteria

- [ ] `guide-step-label.integration` (new): 금융 학생증's 발급 shows 우리은행 with its building line on the map, 정보 등록 moves the label to 학생지원센터 with 평일 09:00–17:50, the other mark keeps its one-line name, and a press on mark 1 goes back to 발급 with the camera unmoved. Fails before.
- [ ] Whole `mobile` lint, prettier and tsc on the tree merged with `origin/5.0/Main`.
- [ ] Emulator pictures of a chosen numbered mark.

## Comments
