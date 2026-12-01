# 177: A class on the map, its card, and 길찾기 from off campus

Status: ready-for-human
Blocked by: 176 (#975), 169 (#969), built on their heads.

Native files: none. Migrations: none. Releases: an app OTA update, and the main server for `classmates`.

## What was wrong

From the owner, 2026-12-01 and 12-02, on the phone and on the proposal pages "강의 카드 제안" and "길찾기를 장소 옆으로 통일하면".

- What the Quest list holds stood on the map, except a class.
- A class row opened its building's card, which a mark at the building now hides.
- 길찾기 was a button on a card whose one action it is, while a place line held it on others.
- Off campus, a building's 길찾기 only said "캠퍼스 밖에 있어요": the tap sends no position off campus, so the guide has no start.
- 관정관's login line was words alone; a building's card jumped in height when its answer came.

## What changes

- A class stands at its building with the Quest list's grey clock, as a place kind of its own (`class`), in the place pills too. Its card: "강의", the course, when, where, and "N과 같이 들어요" from `classmates`, which the main server finds by place, room and times.
- A class row opens the class card, as its mark does.
- "길찾기 ›" ends the place line on every card that has one; a card without a place line, a building's, keeps the button.
- Off campus, every 길찾기 walks from the main gate (`MAIN_GATE`).
- 관정관's "로그인하면 좌석 현황을 볼 수 있어요 ›" logs in; a building's waiting card keeps a button's room.
- A shuttle loop's failed refetch keeps a drawn way (#974's review).

## Acceptance

- [x] `class-marks.unit`, `card-route-line.unit`, `card-login-and-waiting.unit`, `route-ride-failed.unit`, `main-route.integration`, `main-class-row-card.integration`, `classmates.unit`, `class-quest-classmates.integration`.
- [x] On the owner's phone in the preview: the class mark and card, 길찾기 from 정문 off campus.
- [ ] After a Release: "…과 같이 들어요" with real Friends.

## Comments

### Agent usage (2026-12-02)

- Agent time: about 3 hours over this session and three subagents, an estimate.
- Tokens: not measured apart from the session's other tickets.
