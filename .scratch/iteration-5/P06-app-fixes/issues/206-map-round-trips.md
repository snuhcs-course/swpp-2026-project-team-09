# 206: Going to the map and coming back

Parent: [P06 spec](../spec.md)
Status: ready-for-human (parts 1 and 2 built on `5.0/P06-206-map-round-trips`, from `5.0/P06-190-quest-done` with
`5.0/P06-197-step-title` and `5.0/P06-195-party-words` merged in; a preview branch, no PR yet). Part 2 waits for 198
(room view only) and 201 (모집글 as a sheet everywhere).
Blocked by: 190, 195, 197 (built on them); part 2 by 198 and 201.

Native files: none. Releases: an app OTA update only. No main server change.

## What happens now

The owner approved the map round trips page on 2026-12-03 (06:10 and 06:40): one "지도에서 보기 ›" per screen that
always opens the thing's map card, "일정 보기" on a 파티's or a Quest's card leading on to its scene, a pill
"‹ …로 돌아가기" back to where the User came from, ✕ that only closes, and things not on the map standing there for the
visit. Today a jump to the map remembers nothing: back on the map leaves the app, the 행사 tab's sheet closes the moment
the tab is left, and an event that is neither a Favorite nor an interest match cannot be shown on the map by any path.

## What changes

| Was | Now |
| --- | --- |
| The 행사 tab's detail sheet has no way to the map; its place line opens the small map sheet | "지도에서 보기 ›" right under the time and place box, for an event with a place, opens the event's card on the map. The place line still opens the small map sheet |
| A tab's sheet closes when its tab is left | Kept while a visit is on, and shown as it was on the way back; closed when the visit ends any other way |
| `openCard` from 알림 or 오늘 dismisses 알림, and back on the map leaves the app | The pill "‹ 알림으로 돌아가기" (오늘로, 행사로, 목록으로) over the card or the scene, and Android's back, open the origin again: a tab as it was, a screen above the tabs opened again over the tab it was on |
| Back on a card closes it | With a visit, back on a card goes back to the origin; without one, as before |
| ✕ on a card closes it | The same, and the visit ends: the pill goes, the User stays on the map |
| ✕ on a scene opened by its card's button leaves the everyday map with no card | It shows that card again (✕, the drag down, and back) |
| An event with no mark cannot stand on the map | On a visit it stands with the event's plain mark (the 행사 tab's icon, no star) until its card closes; starred meanwhile, it stays as a Favorite |
| A recruiting 파티 the map holds no card of opens nothing | On a visit it stands with the recruiting mark and its card until the card closes |
| Held 파티's card: "퀘스트 보기 \| 파티 열기"; a closed or not activated one: "완료 \| 퀘스트 보기" with 길찾기 as its button | One card for every Quest the User holds, activated or not: "일정 보기 \| 퀘스트 보기", 길찾기 at the place line's end, no 완료 (a Quest is marked done on the Quest list alone) |
| A row of the Quest list (on the map and the whole screen) opens the Quest's scene | It brings the map to the Quest and opens its card; a Quest with no place on the map opens its room; a reopened request still opens its answer |
| Recruiting 파티's card: "자세히 보기 \| 참여하기" | "일정 보기 \| 참여하기"; the 모집글 still opens from the card's title |
| The own scene's "관리" | "퀘스트 보기" |
| The AI answer's recruiting card "퀘스트 보기" | "일정 보기" (the same words as everywhere: "일정 보기" opens a scene) |
| The whole-screen Quest list's row closes the list | The same, with the pill "‹ 목록으로 돌아가기" back to the list |

Not changed: the small map sheet, the event card's contents and its star (already in its head), the AI answer's
recruiting scene, which still returns to its answer.

## Cases

| From | Press | Map shows | Pill | ✕ | Back |
| --- | --- | --- | --- | --- | --- |
| 행사 tab, detail sheet | 지도에서 보기 | the event's card at its place; a mark for the visit if none stood | ‹ 행사로 돌아가기 | card closes, visit ends, the sheet closes | back to the sheet |
| 행사 tab, event with no place | — | no row | — | — | — |
| Map card's 자세히 보기 → detail sheet over the map | 지도에서 보기 | the sheet closes, the same card shows | none | as today | as today |
| 알림 / 오늘 row with a card address | the row | the card | ‹ 알림으로 / 오늘로 돌아가기 | card closes, visit ends | back to the origin |
| `/quests` row (class, scene) | the row | the class's card or the Quest's scene | ‹ 목록으로 돌아가기 | ends the visit | back to `/quests` |
| A visit's card | another mark | the other card | gone | — | as today |
| A visit's card | a tab | that tab | gone, origin's sheets closed | — | — |
| A held Quest's card | 일정 보기 | its scene | kept | back to the card | back to the card |
| A recruiting 파티's card | 일정 보기 | its scene | kept | back to the card | back to the card |
| A scene | 퀘스트 보기 | the room | — | — | — |

Part 2 (built after 198, 201, 202, 203 and 208 were merged in):

| Was | Now |
| --- | --- |
| The room's 일정 has no way to the map | "지도에서 보기 ›" under the 일정 list opens the Quest's card as a visit, "‹ 퀘스트로 돌아가기" opens the room again; no row for a Quest whose shown step has no place on the map, or one marked done |
| The 모집글 sheet has no way to the map | The same row under its 일정 opens the 파티's card at its next step's place; the sheet gives way to the map during the visit and shows again as it was by "‹ 모집글로 돌아가기"; it closes if the visit ends otherwise. No row when that step has no place on the map |
| The room's member row dismisses the room | A visit: "‹ 퀘스트로 돌아가기" opens the room again |
| 파티 › 초대's card body takes no press | It opens the invitation's scene on the map, as 알림's row does, with "‹ 초대로 돌아가기" back to 초대 |

The way back to a tab gives the tab its address parameters again, so 파티 comes back on 초대.

## Comments

### Part 1 checks (2026-12-03)

- `pnpm lint`, `pnpm format:check` and `pnpm typecheck` of `mobile` pass.
- Passing: `map-round-trips.integration` (12 new), `features/visit-pill-words.unit` (new), `quest-scene-action.unit`,
  `card-two-cells.unit`, `card-route-line.unit`, `features/map-adapter-places.unit`, `features/quest-card-lines.unit`,
  `features/interest-mark-cards.unit`, `recruiting-gives-way.unit`, `main-card.integration`,
  `main-controls.integration`, `quests-done.integration`, `answer-frame-quest-cards.integration`,
  `map-event-card.integration`, `events-sheet-back.integration`, and the new test in `quests-screen.integration`.
- Failing on the base commit before this change too, so not from it: `features/screen-data.integration` "has a card for
  the Global Event, …" (a `class` card is there now) and `quests-screen.integration` "closes it and opens the Quest's
  scene on the map for any other row" (it looks for the 지도 tab, which a scene hides).
- Not run against the base: the new tests. They look for a row and a pill that did not exist before.

### Agent usage (2026-12-03)

- Agent time: about 2 hours for part 1, this session alone, much of it waiting on tests under a loaded Mac. It is an
  estimate.
- Tokens: the session's own totals are not readable from here.
