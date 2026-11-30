# 119: The guide's list stands its items on the map

Status: in-progress
Blocked by: nothing.

Native files: none. Migrations: none. Releases: the app (an OTA update).

## What was wrong

- The user's phone pictures of #854 (2026-11-30, `guide-854-after-*`): with the 새내기 가이드's list open, the map behind it still drew the everyday 식당, 행사 and 파티 marks, and none of the guide's items. His rule for the guide (2026-11-30): everything in it is a place on the map, and it must sit with the map ("무조건 지도와 조화롭게 어우러져야해").
- The approved design (`notes-ko/handoff/guide-final-design`, section 3, scene 1): the map is the table of contents and the sheet explains.

## What changes

- While the list is open, the everyday layers are not drawn, by the one rule that hides them while a question is open (`everydayLayers` of `use-map-view.ts`, P06-112). A quest's open guide goes through the same rule, so Friends' faces stay there too, as under an answer.
- The shown category's items stand on the map, one mark per item at its first place, with its list row's icon: the meal answer's soft candidate round, its rim and icon in the guide's navy.
- Items whose marks would overlap at the zoom shown merge into the group-mark pill (P06-96), whose parts are the items' icons; a press on it brings the camera close to its place, where the marks part.
- A change of category chip changes the marks, and the camera fits the category's marks over the sheet's middle height, as a quest's guide fits its places.
- A press on a mark chooses it: it becomes the meal answer's pick, with its two-line label below (the item's title with "›", then its places' names), and its list row is highlighted. A press on the chosen mark, label included, or on any row opens the item.

## Choices the design leaves open

- An item whose first place is not on the places list (a mock without it) draws no mark, as a quest's guide does for such a place.
- A press on a pill: the camera goes close, as a press on merged study pins fits them, rather than choosing one of them.
- One item is chosen at a time; a new chip clears the choice.

## Acceptance criteria

- [ ] `guide-list-marks.integration` (new): with the list open no everyday mark is drawn and the 생활 items stand as marks with 학생증 and 분실물센터 in one pill; 공부·학사's chip changes the marks and fits the camera; a press on 천원의 식사's mark gives it the two-line label and highlights its row; a second press opens it. Fails before.
- [ ] Whole `mobile` lint, prettier and tsc on the tree merged with `origin/5.0/Main`.
- [ ] Emulator pictures of the list's marks and a chosen mark.

## Comments
