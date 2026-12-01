# 170: A row of the guide's list opens the item's card on the map

Status: in-progress
Blocked by: #970 (the items' cards), which this branch is built on.

Native files: none. Migrations: none. Releases: the app (an OTA update).

## What was wrong

- The user's decision of 2026-12-01 (`notes-ko/handoff/guide-structure`, 가안: layer + card + scene): the list is a plain sheet over the everyday map, and a row brings the item to the map, its mark chosen and its card open. It used to open the item's scene at once.

## What changes

- A row whose item has a card (an item with a place, #970) closes the list and opens that card, with its mark chosen (`useMainTutorial`'s `openQuest`). The card's 자세히 보기 and 일정 보기 open the scene (#970).
- A row whose item has no place opens its scene, as before.
- Tests: `openRow` (`support/tutorial.ts`) opens a scene from a row through the card's 자세히 보기 where a card opens, and `openGuide` uses it.

## Acceptance criteria

- [ ] `tutorial-list.integration`: a row opens its card on the map, the list closed, and sends nothing (it opened the scene before).
- [ ] The guide's tests that open a scene from a row pass through `openRow`.
- [ ] Whole `mobile` lint and tsc.
