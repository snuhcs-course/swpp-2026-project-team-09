# 153: 길찾기 at the end of the place line on every card

Status: ready-for-human
Blocked by: 158.

Native files: none. Migrations: none. Releases: none.

## What was wrong

After 158, 길찾기 is still a button-row cell on the own Quest, closed 파티 and building cards. On a building with two or three plans it is a "길찾기 ›" row. So it stands in a different place on each card, and it takes a cell from the card's main actions. The user approved on 2026-12-01: 길찾기 is not in the button row. It is a text link "길찾기 ›" at the end of the place line, in the same place on every card. Only a card whose one action is 길찾기 keeps it as its button.

## What changes

- `RouteLink` (`screens/main/route-link.tsx`) is the one link: "길찾기 ›" in navy, with no border and no ground, the same tone as "예약 취소 ›".
  - Its touch area is 48 high (20 for the words and 14 of slop above and below), so the line does not grow.
  - It never shrinks: the place's words keep to one line and are cut first.
- On the map card (`card.tsx`), the first line with the pin ends with the link (`routeOnLine`), for the kinds with a place and a way there: event, 파티, shared Quest, 식당, 공부공간.
  - The 길찾기 cell leaves the row, and the card's other action takes the row (a Quest's **일정 보기**, filled, full width).
  - A card whose one action is 길찾기 (a 공부공간 without live seats) keeps its button and has no link.
- On a pressed building (`place-card.tsx`, `card-facts.tsx`), the way's line ("걸어서 5분 · 12:30 도착") ends with the link beside a plan.
  - Without a way line, the link goes on the first line that is not a Friend's, else on a line of its own.
  - The building with nothing else to do keeps its one 길찾기 button.
- A press does what the button did: route guidance, then the card closes.
- No two presses overlap. The map card's place line was not pressable before, and the head's title press is a separate row. On a building, a Friend's line is its own press, so the link never goes on one.

### Every card with a place line, was (158) → now

| Card                                                   | Was                                                    | Now                                                      |
| ------------------------------------------------------ | ------------------------------------------------------ | -------------------------------------------------------- |
| 행사                                                   | 자세히 보기 · **같이 갈 사람 찾기**                    | same row; "길찾기 ›" on the place line                   |
| Recruiting 파티 of others                              | 자세히 보기 · **참여하기**                             | same row; "길찾기 ›" on the place line                   |
| Own or held open 파티                                  | 일정 보기 · **파티 열기**                              | same row; "길찾기 ›" on the place line                   |
| Closed 파티 / shared Quest                             | 길찾기 · **일정 보기**                                 | **일정 보기**, full; "길찾기 ›" on the place line        |
| Own Quest held alone                                   | 길찾기 · **일정 보기**                                 | **일정 보기**, full; "길찾기 ›" on the place line        |
| 식당                                                   | **메뉴 보기**                                          | same; "길찾기 ›" on the place line                       |
| 공부공간 with live seats (관정관)                      | **좌석 현황**                                          | same; "길찾기 ›" on the place line                       |
| 공부공간, no live seats                                | **길찾기**                                             | same (its one action), no link                           |
| Building: meal                                         | 길찾기 · **여기서 먹기**                               | **여기서 먹기**, full; "길찾기 ›" on the way's line      |
| Building: events                                       | 같이 갈 파티 · **행사 보기**; row 길찾기               | same two; "길찾기 ›" on the way's line, no row           |
| Building: meal and events                              | 행사 보기 · **여기서 먹기**; rows 같이 갈 파티, 길찾기 | same two; row 같이 갈 파티; "길찾기 ›" on the way's line |
| Building, nothing there                                | **길찾기**                                             | same, no link                                            |
| Friend, 파티 member, shuttle, 내 위치, 어디까지 보이나 | no 길찾기                                              | same                                                     |

## Acceptance

- [x] The map card's link, its place words cut first, its touch area, a Quest's row, 식당, the one-action 공부공간 and a card without a way there (`card-route-line.unit`).
- [x] The building's link on the way's line, never on a Friend's line, and on a line of its own (`card-route-line.unit`). The actions with the link (`place-card-actions.unit`).
- [x] Both failed on 158's code: 8 of 13 cases.

## Comments

### Agent usage (2026-12-01)

One session (Opus 5.5) worked on tickets 142, 158 and 153 together. The figures cover all three, because they cannot be split apart reliably.

- Agent time: about 3.4 hours (18:08–21:33 UTC on 2026-11-30), an estimate. About 1.5 hours of it was test runs under heavy machine load. Roughly 0.8 hours went to 142, 1.9 hours to 158 and 0.7 hours to 153.
- Tokens: 976 input, of which 134,153,304 cache reads and 750,508 cache writes come on top; 343,360 output. No subagents.
