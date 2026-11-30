# 107: An events or 파티 answer lists its candidates as a meal's does

Parent: [P06 spec](../spec.md)
Status: in-progress
Blocked by: None.

Native files: none. Releases: an app OTA update and the main server (one reason's words). No migration.

## What happens now

The user's phone on 2026-11-30 ("오늘 갈 만한 행사 있어?", "이번 주에 갈 만한 행사 있어?", "갈 파티 있어?"):
- The sheet has no sentence and no list, only three buttons of different heights ("같이 갈 파티" on two lines).
- An unchosen candidate's flag repeats its round's number, and a time shows from behind its edge ("20", "18:", "17:").
- A press on the chosen flag opens a white box ("제목 | …").
- The camera fits two of three candidates.
- A long straight grey line crosses the campus to the next Class.
- A week's candidates say no day.
- A dropped 파티's reason says "12:30 수업과 겹쳐요" with no day, for a Class of another day.

## What to build

- Events and 파티 answers list their candidates through the meal/study list (number, title, time · place, with the day when it is not today), with the sentence above and a row press choosing the Plan and its mark.
- The actions are one row of equal cells, each label on one line at font scale 1.0 and 1.3: 여기로 · 파티 찾기 · 새로 모집, or 참여하기 / 참여 신청 · 새로 모집.
- A mark's flag carries no number its round already shows, and its time never shows past its edge.
- No box at an events or 파티 pick.
- The camera keeps every candidate in view.
- The route rule, written in `mobile/README.md`: a way only for the chosen candidate, from where the User will be just before it, and never a straight line; a walk or a ride with no path is not drawn.
- A dropped 파티's reason names the day of a Class on another day.

## Acceptance

- [ ] The list, the row press, and the equal one-line cells (`answer-events-list.unit`).
- [ ] Numbered once and no stray time (`listed-answer-marks.unit`, `candidate-label-line.unit`).
- [ ] No straight line (`answer-route-rule.unit`).
- [ ] The day in a dropped reason (main-server `recruiting-busy-at-start.unit`).

## Left for a follow-up

- One way style with the leg's minutes for every answer kind (meal's), and shuttle rides along the road for non-meal answers.
- "나" shown only when the origin is the User's position now.
- Clause 1's one gap: with location off, the main server still starts from a Class that ended up to 20 minutes ago.
- A meal by the shuttle: the straight `[route.from, route.to]` while its legs are unknown, and the `??` fallback for walks never asked for (`shuttle-legs.ts`).
- A seat booking's scene has no ways, so its "걸음 N분" stays when its line is dropped (`use-made-scene-map.ts`).
- The sentence over a list opened with no words, or after "파티 찾기", is the meal's or the events'; it should be the list's own (its kind and count), with staleness checked by kind.
- How many candidates each kind has, and how a period's are chosen: the user is settling that rule first (`CANDIDATE-COUNTS.md`).

## Comments
