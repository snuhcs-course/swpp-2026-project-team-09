# 148: The 행사 detail's place opens on a map, and blue means pressable on the 파티 cards

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for the phone)

Native files: none. Releases: an app OTA update only.

## What happens now

The user's phone on 2026-11-30 and 2026-12-01:

- The 행사 detail sheet shows the place ("서울대학교 연구공원 943동 1층 대형 세미나실") as plain words, while a 파티's place in its 모집글 is a blue line with › that opens the place on a small map.
- On 찾기's and 내 파티's cards, the event line ("[Alpha] 개발자 선배와의 커피챗") is blue, but the line itself opens nothing: the whole card takes the press.

## What changes

The detail sheet's place line is the 모집글's place part (`PlaceWords` and `usePlaceOnMap`): a blue line with ›, dimmed while pressed, read as the place with the hint "지도에서 보기", whose press opens the same place sheet with the small map. The event carries its point (`EventView.point`): the main server publishes an event only with a position inside the Campus Boundary, so every event with a place's words has one. An event without a place has no place line.

`InfoLine` draws blue only for a line that opens something (`link`). The event line (`event`) is the ink colour, a step darker than a card's grey time and place, with its calendar icon in the same ink. `EventLine`, the pressable event line of the 모집글 and the room, passes `link` and keeps its blue and ›.

| Place                                           | Was                            | Now                                                |
| ----------------------------------------------- | ------------------------------ | -------------------------------------------------- |
| 행사 detail sheet's place, from any opener      | plain words                    | blue with ›, opens the place sheet over the detail |
| 행사 tab's row                                  | the row opens the detail       | unchanged: the row takes the press                 |
| The map's event card                            | its own place line             | unchanged: "길찾기 ›" is another ticket's          |
| The join sheet's 장소 row                       | words in a confirm sheet       | unchanged: a question before joining, not details  |
| The room's plan, an invitation, a 파티's 모집글 | a picked point opens the map   | unchanged: already the same part                   |
| 찾기's card, 내 파티's card: the event line     | blue, opens nothing of its own | ink, calendar in ink, no ›                         |
| 모집글 and room: the event line                 | blue with ›                    | unchanged                                          |
| An event the 행사 list does not hold            | plain words (#930)             | the event line's ink, no ›                         |

The place sheet has no way to the route: it shows the place on a small map only. None is added here.

## Acceptance

- [x] The detail's place line is a blue button with ›; its press opens the place sheet, and back returns to the detail (`event-detail-sheet.integration`, failing before).
- [x] From the detail a 파티's room opens, the same place sheet opens and its close returns to the detail, in the room (`event-detail-sheet.integration`, failing before).
- [x] An event without a place has no place line to press (`event-detail-sheet.integration`).
- [x] The event line on 찾기's and 내 파티's cards is ink, not blue, without › (`party-find.integration`, `party-mine-cards.integration`, failing before).

## Comments
