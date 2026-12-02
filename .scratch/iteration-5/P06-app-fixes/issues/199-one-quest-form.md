# 199: 퀘스트 만들기 and 퀘스트 수정 are one screen; the step sheet and the place sheet redone

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built on `5.0/P06-199-one-quest-form`, from `5.0/P06-190-quest-done` with
`5.0/P06-197-step-title` and `5.0/P06-195-party-words` merged in; a preview branch, no PR yet)
Blocked by: 190, 195, 197 (built on them). Goes with 198, the room made view only, whose ⋮ → 수정하기 opens this form.

Native files: none. Releases: an app OTA update only. No main server change: the edit sends its 일정 with the routes
the room's step edit already uses (`POST`, `PUT` and `DELETE /quests/:id/sub-quests`).

## What happens now

The owner's phone check on 2026-12-03 (points 1–7 of the feedback page): "퀘스트 만들기와 퀘스트 수정은 완전히 동일해도
되지 않아? 어디는 연필이 있고 어디는 연필이 없고. … 일정도 마찬가지로 옆에 날짜 빼야 하고. 두 화면은 공용화 해도 되지
않아?" 퀘스트 수정 hid the 일정 (the room changed them), the title and description had pencils, the 일정 title repeated
the date of the 날짜 row above it, the event picker's "이 행사 추가" replaced an event already chosen, and the step and
place sheets were found poor ("이 UI가 너무 아쉬워"); a place picked on the map could not be told apart, and the "?"
help of 장소 종류 was not wanted.

## What changes

| Part | Was | Now |
|---|---|---|
| 퀘스트 수정 | 제목, 설명, 관련 행사, 날짜, 파티 설정; no 일정 | The same parts in the same order as 퀘스트 만들기: 제목, 설명, 관련 행사, 날짜, 일정 with "+ 일정 추가", 파티 설정. Only the head ("퀘스트 수정") and the button ("수정 완료") differ, and it opens filled |
| 일정 in an edit | Changed in the room, each change sent at once | Added, changed and deleted in the form, all sent by 수정 완료 in one go: added first, then changed, then deleted, so a Quest never stands without a step; back sends nothing |
| 날짜 moved in an edit | Each timed step moved by a separate list (`dayMovesOf`) | The form's steps move with the day, as in 퀘스트 만들기, and are sent as changed steps |
| 날짜 of an edit with no timed step | "미정", no press | Chosen as in 퀘스트 만들기, with 지우기; with a day and no timed 일정, 수정 완료 asks "시간을 정해 주세요" |
| 관련 행사 in an edit | Pressable without an event; the event picked was never sent | No press in an edit (the main server cannot change a Quest's event); without one it reads "없음" |
| Title and description | A pencil beside each | No pencils, in both |
| "일정" section title in the form | The day beside it | No day (the 날짜 row above says it). The room and the 모집글 keep theirs |
| Event sheet button in the picker | "+ 이 행사 추가" | "이 행사 선택" with no event chosen, "이 행사로 바꾸기" over another event (no icon on either); "행사 빼기" as before |
| Step sheet | 내용, 언제, 어디서, 취소 · 추가/수정, then a "일정 삭제" row; the first row's sheet had "모이기 빼기" as a red button | 내용, 언제, 어디서, then 취소 · 추가/수정; a red "삭제" at the right of the head where the step may go (an added step, an edit's step while another one or the event remains, 모이기 before an event) |
| 어디서 | One line with a kind tag | What was chosen: a place with a position shows a small map with its pin, its name and "학교 건물" or "지도에서 고른 곳 · 301동 근처"; words alone show the words. A press opens the place sheet |
| Place sheet | Search, rows with ✓, "지도에서 직접 고르기", "'…' 이름만 쓰기", a "선택" line with a tag, a "?" help of 장소 종류 | Search ("건물이나 장소 이름") with the buildings found and "지도에서 고르기"; once chosen, a small map with its pin and "학교 건물" or "지도에서 고른 곳 · 301동 근처", with "다시 고르기"; "장소 이름"; the line "학교 건물은 검색으로, 그 밖의 곳은 지도에서 골라요."; "이 장소로 정하기", which waits for a name. No "?" and no "이름만 쓰기" |
| A form row's place | Plain grey words; the event step's line blue but not pressable | A map point or a list Place (the event's place too) is in the link colour with › and opens the small-map sheet; words alone stay grey |

### The three stored kinds of place

The server's contract does not change. `placeToSend` (unchanged) maps the sheet onto the three kinds:

| What the User did in the sheet | Sent as |
|---|---|
| Chose a building of the search (or a map point inside a building) and kept its name | `{ placeId }`, a list Place |
| Chose a building and changed 장소 이름, or chose a map point and typed 장소 이름 | `{ latitude, longitude, label }`, a map point with that name |
| Chose nothing and typed 장소 이름 | `{ label }` words alone, or `{ placeId }` when the words name exactly one building, as before |

A map point needs a typed name (the button waits for it), as the owner asked ("지도에서 고르고 대략 텍스트로 쓸 수 있으면").
"다시 고르기" drops the choice, and a building's name with it.

### Decided here

- The building line is "학교 건물" alone: the app's Place has no college field, so "공과대학 · 301동" of the drawing has
  no data behind it.
- The "근처" words come from `GET /places/at` for the point, by the building's number ("301동 근처"), else its name.
- The room's step sheet (`room/plan-steps.tsx`, `room/plan-form.tsx`) is left as it is, for 198 to remove; it uses the
  new place sheet meanwhile. The form now draws its own list from the shared row (`StepRow`), not the room's
  `PlanSteps`.

## Tests

- `features/quest-form-steps.unit`: the edit's steps held, the order of add/change/delete, the three kinds of place,
  날짜 asking for a time in an edit.
- `features/quest-one-day.unit`: a moved 날짜 sends each timed step (was `dayMovesOf`); it failed first because the
  diff compared time strings, not instants.
- `party-form-edit.integration`: the edit shows the 일정 without the day; adds and deletes a step sent in order; the
  only step has no 삭제; 관련 행사 없음 takes no press (failed before: the picker opened and its pick was never sent).
- `events-party-form.integration`: 이 행사 선택 / 이 행사로 바꾸기 without an icon / 행사 빼기.
- `party-form-place-sheet.integration`: rewritten for the new sheet.
- Swept: `party-form-steps`, `party-form-place-saving`, `party-form-day-needs-time`, `party-form-own-party`,
  `party-form-picker-back`, `answer-frame-proposal-edit`, `room-plan`, `room-place-sheet`, `room-typed-place`,
  `support/party-form.ts`, `support/events.ts`.

## Comments

### Agent usage (2026-12-03)

- Agent time: about 3 hours, this session alone, most of it waiting on test runs on a loaded Mac. It is an estimate.
- Tokens: the session's own totals are not readable from here; no subagents.
- Not verified on a device: no emulator pictures yet (the owner checks the phone preview first). Local tests: the six
  form files and the two unit files passed; the room tests (`room-place-sheet`, `room-typed-place`, `room-plan`) and
  the other swept files were left to GitHub Actions on the orchestrator's word.
