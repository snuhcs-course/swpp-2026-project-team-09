# 146: A guide's scene sheet in the app's own look: navy what is pressed, 길찾기 at the place line, the shared button row

Status: in-progress
Blocked by: nothing.

Native files: none. Migrations: none. Releases: the app (an OTA update) and the main server (a content change, 관정's icon).

## What was wrong

- The user's decision of 2026-12-01 (`notes-ko/handoff/guide-structure`) and his words of the same day:
  - 길찾기 is never pink; it takes the shared look.
  - What is pressed is navy.
  - The chosen step tab is pale blue with navy.
  - The guide's rose stays only on the map's marks, the 편의기능 tile, an item's icon and the list head's compass.
- The scene sheet drew the guide's rose in many places:
  - the chosen step tab's number and words;
  - 길찾기 and the AI's button in the footer;
  - a chosen spot;
  - an online step's last row and its note;
  - a kind's tile;
  - the chosen kind's tag.
- 길찾기 was a cell of the footer, or a row of its own when the footer held another button.
- 관정's icon was a closed book, while every study place in the app is the 공부공간 layer's open book.

## What changes

- The chosen step tab is pale blue, with its number's round and its words in navy, as the list's chosen chip is.
- 길찾기 is "길찾기 ›" in navy at the end of the step's place line (or its spot's), or alone where no line is shown. Its accessible name stays "길찾기".
- The footer is the shared `ButtonRow` (the card button rules of 2026-12-01):
  - 퀘스트에 넣기 is its one main button, filled navy on the right.
  - The step's other button, a site's or the AI's, stands outlined on the left.
- A chosen spot is pale blue with navy words.
- An online step's last row has a navy edge and a navy number.
- A kind's tile is navy on pale blue.
- The chosen kind's tag is neutral grey.
- 관정's icon is `bookOpen`, which the main server's content names (`TUTORIAL_ICONS` takes it).

## Acceptance criteria

- [ ] `guide-scene-sheet-look.integration` (new), each failing before:
  - nothing in an item's sheet or footer is the guide's rose;
  - the chosen tab is pale blue with navy;
  - 길찾기 stands at the end of the place line, and the footer holds 퀘스트에 넣기 alone at a step whose only other button was 길찾기;
  - a step's AI button stands beside 퀘스트에 넣기.
- [ ] `tutorial-content.unit` (main server): 관정's icon is `bookOpen`. Fails before.
- [ ] Swept: the guide's tests that pressed 길찾기 in the footer or read its cells.
- [ ] Whole `mobile` lint, prettier and tsc on the tree merged with `origin/5.0/Main`; the main server's lint and the changed test.
