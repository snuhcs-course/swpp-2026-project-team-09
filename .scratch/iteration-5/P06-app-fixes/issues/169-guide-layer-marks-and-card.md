# 169: The guide's items on the everyday map while its layer is on, and each item's card

Status: in-progress
Blocked by: #946 (its place line part, `RouteLink`/`Line`, which this branch takes in).

Native files: none. Migrations: none. Releases: the app (an OTA update).

## What was wrong

- The user's decision of 2026-12-01 (`notes-ko/handoff/guide-structure`, 가안: layer + card + scene): the guide is a layer of the 편의기능 stack (#951), but turning it on put nothing on the map; an item could be reached only through the chip's list.

## What changes

- While the guide's layer is on, each item with a place stands at its first place as a map mark in the guide's rose (`MapPlaceKind` and `PlaceKind` `guide`, `kindTone.guide`), grouped with the other things at that place by the map's present rule (`groupedByPlace`).
- A press opens its card (`CardView` kind `guide`, `features/tutorial/guide-cards.ts`), drawn by the shared card:
  - "새내기 가이드 · <분류>", the title, and the place line with the pin and "길찾기 ›" (#946);
  - [자세히 보기 | 퀘스트에 넣기], and 일정 보기 alone once the item is added.
  - 자세히 보기 and 일정 보기 close the card and open the item's scene.
- 퀘스트에 넣기 is one for the card and the scene: `useGuideQuest` moved into the tutorial flow (`flow.toQuests`).
- The card can be asked about: `card-context` kind `guide`, word "가이드", no example questions, and `sent: { kind: 'guide', key }` (#941 is merged).

## Open

- An account whose tutorial is `finished` and that turned the layer on on the phone (#951) gets the chip but not yet the marks: the marks follow the server's offer (`showsPill`).

## Acceptance criteria

- [ ] `guide-layer-cards.integration` (new):
  - a freshman's map marks 분실물센터, and its card holds the kicker, the title, "길찾기 ›", 자세히 보기 and 퀘스트에 넣기;
  - 자세히 보기 opens the scene;
  - 퀘스트에 넣기 turns into 일정 보기;
  - turning the layer off takes the marks off.
- [ ] Whole `mobile` lint and tsc.
