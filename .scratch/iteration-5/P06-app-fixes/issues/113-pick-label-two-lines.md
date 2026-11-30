# 113: The chosen meal place's label always has its two lines

Status: in-progress
Blocked by: nothing.

Native files: none. Migrations: none. Releases: the app (an OTA update).

## What was wrong

- The user's alpha check (2026-11-30, pictures 229 and 230): the same pick read "302동식당 18:06 / 핫커리&치킨까스 외 5 메뉴 ›" in the list view and "302동식당 18:06" in the words view. Where no side was clear, the label dropped to one line if that fitted (P04 ticket 89), so the sheet's height decided it.

## What changes

- The label keeps its two lines at every sheet height; where no side is clear, only its side is chosen (clear of people's marks, labels, faces and lines, then the fewest rounds). The sheet's low height is unchanged (the user's decision).

## Acceptance criteria

- [x] `features/answer-pick-room.unit`, rewritten to the rule: 3 of 4 fail on the old code, 4 of 4 pass.
- [ ] Checked on the phone.

## Comments
