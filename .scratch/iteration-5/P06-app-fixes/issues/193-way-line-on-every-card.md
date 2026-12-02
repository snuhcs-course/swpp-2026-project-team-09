# 193: Every card with 길찾기 says how long the way is

Status: ready-for-human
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

For every kind, 길찾기 now draws the way the line states: the server's guide action of the same building, to the card's own mark, or a walk to that mark when no building is found there. The server already says "정문에서 …" for an off-campus tap (`assistant-taps.integration`), so the server is unchanged.

## What changes

- `useCardWay` (`card-way.ts`): the Place at the card's own point (`usePlaceOf`), then the same tap the building card asks (`useTapAnswer`, whose cache both share). Its `route` facts are the line; its guide action is what 길찾기 draws.
- `Card` takes `way` and shows it with `CardFacts`, the building card's part, under the place line. "…" while asked keeps the card's height (P06-185). No line for a point at no building or a failed ask.
- The owner chose A on the proposal "카드마다 걸어서 몇 분": the line shows from the card's opening, right under the place line, with "길찾기 ›" at its end. A card without a place line (an event with no place words) shows the line first, with "길찾기 ›" on it.
- 길찾기 draws the building's way (from 정문 off campus, by the shuttle where the answer takes it) to the thing's own mark. A press before the answer came is held until it comes, as on the building card, so a second press asks nothing new.
- The card's Place is asked at its own point with no other point's answer standing in (`usePlaceOf`); a failure counts as no building.

## What the line says

The building card's words, from the main server's same answer:

| Case | Line |
| --- | --- |
| On campus, walking | "걸어서 15분 · 12:25 도착" |
| Off campus (the owner's question, "캠퍼스 밖이면 정문에서라는게 뜨는거지?") | "정문에서 걸어서 16분 · 12:41 도착"; the way is drawn from 정문 |
| By the shuttle | "셔틀로 9분 · 18:52 도착", and under it, small, "18:40에 나서 정문에서 18:43 셔틀" (or "…에서 타요 · 기다림 약 N분") |
| Off campus by the shuttle | "정문에서 셔틀로 …" with the same small line |

## Acceptance

- [x] Failing-first: `card-way-line.integration` (a 파티's card says the building's way line and 길찾기 draws that way; failed before the fix). It also covers off campus (the line from 정문, `locationMissing: 'off-campus'` sent, the way drawn from the gate) and the shuttle's two lines.
- [x] `card-way-kinds.unit`: each of the six kinds, made by its own adapter, asks the way and has the line for it; a card without a place line puts 길찾기 on the way line (failed before the fix).
- [x] Swept: `main-route`, `main-route-clear`, `answer-frame-cards` (a press is now held until the way is known), `main-card`, `card-route-line`, `main-place-group`, `study-layer`, `map-event-card`, `main-class-row-card`, `building-card-buttons`.
- [ ] On the owner's phone in the preview.

## Comments
