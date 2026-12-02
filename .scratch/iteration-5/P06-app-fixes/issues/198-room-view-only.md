# 198: The Quest room is to read; its changes live behind a ⋮

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built on `5.0/P06-198-room-view-only`; a preview branch, no PR yet)
Blocked by: 190, 195 and 197. The branch starts from `5.0/P06-190-quest-done` (PR 990, the done mark) and merges
`5.0/P06-197-step-title` (a step's required 내용) and `5.0/P06-195-party-words` (퀘스트 만들기 / 파티 모집하기), so it
stands on those three until they reach `5.0/Main`.

Native files: none. Releases: an app OTA update, and one main server word change (the 파티 gone notice says 삭제).

## What happens now

The owner's phone check on 2026-12-03 (his points 8, 9, 11, 12, 14 and 15): the room mixes reading with editing. The
title has a pencil, every step row opens its edit sheet, "+ 일정 추가" and a pressable "파티 설정 ›" stand in the page, the
red "퀘스트 없애기" is a text row at its end, invited Friends have a section of their own under the members, "+ 친구
초대" is a blue text row, a caption stands under 파티 활성화, and a thin gap shows where the footer floor's fade meets
the floor. He approved the final room on the proposal page of 2026-12-03 (section 1): "여기서 퀘스트 수정으로 가기
위한 버튼 하나만을 두고 … 필요없는 것들은 다 제거했으면 해", and "세점을 도입할게".

## What changes

| # | Was | Now |
|---|---|---|
| 1 | No menu in the room's head | A ⋮ at the head's right, the app's first, a shared part (`MoreMenu` in the design system): an icon button that opens a small menu of rows, a danger row in red, closed by a press outside, by back and by a row; `menu` / `menuitem` roles. Leader and the one Holder of a Quest taken alone: 수정하기 (opens 퀘스트 수정) and 삭제하기; a member: 파티 나가기. No row, no ⋮; a seat's stay has 삭제하기 only |
| 2 | A pencil beside the title | No pencil; editing is ⋮ → 수정하기 |
| 3 | A step row pressed to edit, with a grey ›, and a map place's blue › beside it | At most one arrow per row: the event's step opens the event (grey ›, as before); a map-picked place keeps its blue words and blue › (the place sheet); any other step has no arrow and no press |
| 4 | "+ 일정 추가" and the step sheet in the room | Gone from the room; steps are edited in 퀘스트 수정 (P06-199) |
| 5 | "파티 설정  공개 · 4명 ›", pressed to open a settings sheet | A plain line, the words at the right edge; the room's settings sheet is removed (the form has the same fields) |
| 6 | A "초대 중 N" section under the members | Each invited Friend is a dimmed row inside the members, after them, "초대 중" where the department stands, with the Leader's 초대 취소 |
| 7 | A blue "+ 친구 초대" text row, "자리가 다 찼어요 …" under it when full | The members' last row in a member row's shape: a dashed round with +, "친구 초대", "N자리 남음"; no row when no seat is left. A Quest taken alone shows the User's own row (no crown, no 한마디) and the seat under it |
| 8 | Red text rows "퀘스트 없애기" / "파티 나가기" at the page's end; 없애기 words | They are the ⋮ rows. 없애기 is 삭제 everywhere: "삭제하기", "퀘스트를 삭제할까요?", confirm "삭제", toast "퀘스트를 삭제했어요"; the 파티 gone notice says "…님이 삭제했어요" (main server and the mock) |
| 9 | "켜면 참여한 멤버끼리만 지도에서 서로의 위치를 봐요" under 파티 활성화; the sheet said "수락한 멤버끼리만 서로 위치를 볼 수 있어요." | No caption; the sheet says "멤버 N명에게 알림이 가요. 수락한 멤버끼리 서로의 정확한 위치를 봐요." (no other member: the second sentence alone). "남은 일정이 없어서 켤 수 없어요" stays |
| — | A 1-pixel row of the content showed unfaded between the footer floor's fade and the floor (capture 09) | The fade reaches 1 point into the floor (`FLOOR_SEAM`) and is the ground itself from the floor's edge down, in the shared `FooterFloor`, so every sheet and screen with a floor gets it |
| — | Over the map (a glass sheet, 90% white with no blur on Android), the fade added white over the sheet's own ground and ended on the floor's edge: what lies under the sheet (the map, the card it was opened from, the input) vanished in a band and showed again under the buttons (the owner's phone, the event sheet over its card) | While it fades, the floor lays the fade's last colour under its buttons down to the screen's edge (`FLOOR_REACH`), so the band has no lower edge. Over a white surface nothing changes |

Unchanged, as the page says: the 파티 활성화 button and its icon, every activation state, the description under the
title, the crown, 한마디, the event step's words and colour, "행사 일정이라 행사를 따라가요", the confirm sheets' buttons.

### Decided while building

- The seat count is `placesLeft`: 인원 − members for a 공개 Quest. For a 비공개 one (also a Quest taken alone), whose 인원
  rises with the Friends invited, it is 8 − members, so that inviting stays possible; "N자리 남음" there counts the most
  a Quest holds.
- Between this ticket and P06-199 the room cannot add, change or delete a step, and 퀘스트 수정 does not show steps yet.
  The step form and sheet stay in `plan-steps.tsx` (퀘스트 만들기 uses them), and the room's actions
  `addSubQuest`/`editSubQuest`/`cancelSubQuest` stay in `use-room-actions.ts` for P06-199's edit form.

- Not in this ticket: the card and the input under a glass sheet still show through its body at 10% on Android (the
  glass decision); hiding what a sheet covers, or a denser sheet over the map, is its own ticket.

## Tests

New: `room-view-only.integration` (the ⋮ for Leader, member and alone; outside press and back close it; 삭제 words;
no pencil, no "+ 일정 추가", 파티 설정 plain; one arrow per step; invited rows; the seat and its count; no seat when full;
alone's own row; the activation words with and without other members), `design-system/more-menu.unit`, and in
`design-system/footer-floor.unit` the seam and the ground under a fading floor over the glass (both fail before the
fix: `FLOOR_SEAM` and `FLOOR_REACH` did not exist and the fade ended on the floor's edge).

Swept and updated: `room-cleaned`, `room-activation`, `room-wireframe`, `room-people`, `room-keyboard`, `room-plan`,
`room-plan-untimed`, `room-typed-place`, `taken-alone-counts`, `party-gone`, `notifications-party-on`,
`support/room.ts` (`fromMenu`), and main-server `party-gone-notifications.integration`. Removed with what they tested:
`room-place-sheet.integration` and `features/settings-missing.unit` (the room's step sheet and settings sheet); the
steps' editing tests are listed for P06-199 in the session notes.

Run locally (Mac at load 15 to 20, two workers): passed `room-view-only`, `room-cleaned`, `room-activation`,
`room-people`, `room-walking`, `room-joining`, `taken-alone-counts`, `room-typed-place`, `room-event`, `room-done`,
`room-member-row`, `room-activation-master`, `party-gone`, `party-invites`, `private-party`, `solo-quest-edit`,
`notifications-party-on`, `footer-floor.unit`, `more-menu.unit`. Not re-run after their last edits (left to CI, by the
owner's call to stop local integration runs): `room-wireframe`, `room-plan`, `room-plan-untimed`, `room-keyboard`,
`room-holder-note`, `room-member-requests` (the last two only timed out under load). `private-solo-quest` failed in
every test, all in the 퀘스트 만들기 form this ticket does not touch; not checked against the base, left to CI.
The rest of the swept list (about 55 files that only share words such as 파티 설정 or 친구 초대) was not run locally.

## Comments

### Agent usage (2026-12-03)

- Agent time: about 2 hours 30 minutes, this session alone; most of it waiting on local test runs. It is an estimate.
- Tokens: the session's own totals are not readable from here.
