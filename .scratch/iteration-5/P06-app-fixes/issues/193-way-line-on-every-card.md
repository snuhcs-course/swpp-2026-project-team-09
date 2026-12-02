# 193: Every card with 길찾기 says how long the way is

Status: needs-triage
Blocked by: none. Off 5.0/Main after #984.

Native files: none. Migrations: none. Releases: an app OTA update.

## What was wrong

The owner's phone, 2026-12-02: "건물 카드를 띄울 수 없는 경우 우리가 길찾기로 대체했지만, 거기에서는 도보 몇 분 몇시 도착 같은 것을 볼 수가 없네". Where a thing's card stands in place of the building's, its 길찾기 draws a way, but nowhere does the card say how many minutes the walk is or when he arrives. The building card says so in its way line (P06-185).

A second fault of the same kind: a thing's 길찾기 drew a plain walk to the card's point, while the building's draws the main server's way (from 정문 off campus, by the shuttle where it is faster).

## The card kinds with 길찾기

`ROUTED` in `thing-card.tsx`; the building card is the reference.

| Card | 길찾기 | Way line before the press, was | Way line after the press, was | Way line, now |
| --- | --- | --- | --- | --- |
| Building (`place-card.tsx`) | at the end of the way line | "걸어서 7분 · 23:50 도착", "…" while asked | the same | unchanged |
| 공식 행사 (`global-event`) | "길찾기 ›" on the place line | none | none | the building's way line under the place line, "길찾기 ›" at its end |
| 파티 (`party`, closed) | "길찾기 ›" on the place line | none | none | the same |
| 퀘스트 / 공유 퀘스트 (`shared-quest`) | "길찾기 ›" on the place line | none | none | the same |
| 식당 (`dining`) | "길찾기 ›" on the place line | none | none | the same |
| 공부공간 (`study`) | "길찾기 ›" on the place line | none | none | the same |
| 강의 (`class`) | "길찾기 ›" on the place line | none | none | the same |

For every kind, 길찾기 now draws the way the line states: the server's guide action of the same building, or the card's point when no building is found there.

## What changes

- `useCardWay` (`card-way.ts`): the Place at the card's point (`usePlaceNear`), then the same tap the building card asks (`useTapAnswer`, whose cache both share). Its `route` facts are the line; its guide action is what 길찾기 draws.
- `Card` takes `way` and shows it with `CardFacts`, the building card's part, under the place line. "…" while asked keeps the card's height (P06-185). No line for a point at no building or a failed ask.
- Where the line stands, and whether it shows before the press: the owner's choice on the proposal (pending).

## Acceptance

- [ ] A failing-first test: a 파티's card says "걸어서 N분 · HH:MM 도착" from the building's answer, and 길찾기 draws that answer's way.
- [ ] Each kind of the table checked in one integration test.
- [ ] On the owner's phone in the preview.

## Comments
