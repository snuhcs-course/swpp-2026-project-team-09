# 201: A 모집글 is one bottom sheet from every way in, and joining opens the room

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built on `5.0/P06-201-post-sheet-everywhere`, from `5.0/P06-190-quest-done` with
`5.0/P06-197-step-title` and `5.0/P06-195-party-words` merged in; a preview branch, no PR yet)
Blocked by: 190, 195 and 197 (built on them).

Native files: none. Releases: an app OTA update only. No main server change: the main server already sends every step
of a recruiting Quest.

## What happens now

The owner's phone check on 2026-12-03 (points 16, 17, 19, 23, 24 and 25), and his complaint of 2026-12-01 about the
행사 tab's sheets:

- 24: a 모집글 opens as a bottom sheet from the 파티 tab and as a full screen (`/post/<id>`) from the 행사 tab, an
  invitation, the chat and the map. "굳이 달라야 하나?" Decided at 03:25: "시트로 통일".
- 2026-12-01: closing what the 행사 tab's "모집 중인 파티" sheet opened left no sheet; it had to be pressed again. The
  event's detail sheet closed itself when its party button opened the "모집 중인 파티" sheet.
- 19: right after joining, the full screen stayed and said "이미 참여 중인 파티예요"; leaving and coming back showed the
  room.
- 16 and 17: the join sheet's head was an icon and "'…'에 참여할까요?", with a line about activating under its box.
- 23: the join sheet's 일정 showed one step, the event's, though another step (10:30 모이기) came first. The main
  server sends the event's step first, then the rest in the order they were made.
- 25: the map's 활성 파티 pill was two short lines ("활성 파티" over "응답 대기") and looked squat.

## What changes

| Where | Was | Now |
| --- | --- | --- |
| 모집글 from 찾기 | Sheet over 찾기 | The same sheet |
| 모집글 from the 행사 tab's 모집 중인 파티 | Full screen `/post/<id>` | Sheet over the 모집 중인 파티 sheet |
| 모집글 from 보낸 신청 | Full screen | Sheet over 초대 |
| 모집글 from the chat's cards and the map's cards (and a notice that opens a map card) | Full screen | Sheet over the map |
| The `/post/<id>` route | A screen | Removed: nothing pushes it, and no push or link lands on it (a push carries only `/main?card=…`, a link only `/invite/<token>`) |
| A sheet opened over another sheet | Both drawn, each with its scrim; most openers closed the one under first | The one under stays open, hidden, with its content and scroll, and shows again as it was when the one over it closes. Back and the left-edge swipe close the top sheet only |
| The event's detail sheet's party button | Closed the detail, then opened 모집 중인 파티 | Opens 모집 중인 파티 over the detail; closing it shows the detail |
| Joining an Open 파티 from the 모집글 | The full screen stayed: "참여했어요", then "이미 참여 중인 파티예요" | The join sheet covers the 모집글; after the join the 모집글 closes, the room opens, and the toast says "파티에 참여했어요" |
| Cancelling the join sheet | 찾기's sheet had closed the 모집글 first | The 모집글 shows again |
| Asking to join an Approval 파티 from the 모집글 | Sheet closed (찾기) or screen stayed | The 모집글 stays and says "참여 신청을 기다리는 중이에요" with 신청 취소 |
| Opening the 모집글 of a 파티 the User is in | "이미 참여 중인 파티예요" (a Holder) or the room (the Leader) | The room, for the Leader and every Holder; the post's footer has no "이미 참여 중" line any more |
| The join toast | "{title} 참여 완료" (join, official recruiting) and "파티에 참여했어요" (invitation) | "파티에 참여했어요" for all three |
| Join sheet's head | Party icon and "'{title}'에 참여할까요?" | "이 파티에 참여할까요?", or "이 파티에 참여를 신청할까요?" for an Approval 파티 |
| Join sheet's box | 일정 (one step), 장소, 멤버 | 파티 (the title), 일정 (every step ahead, in time order, "내일 12:00–12:25 · 학생회관"; over three, the first three and "외 N개"), 멤버 |
| Join sheet's lines | "멤버가 파티를 활성화하면, 수락한 멤버끼리 위치를 공유해요." | Gone. An Approval 파티 says "파티장이 수락하면 들어가요."; the red warning about the User's own 파티 of the event stays where it applies |
| 활성 파티 pill | Two lines, "활성 파티" over "응답 대기" | One line, "활성 파티 · 응답 대기" or "활성 파티 · N명 공유 중", as wide as its words |

How it is built:

- `design-system/sheet-stack.ts` keeps the open sheets in the order they opened. `BottomSheet` hides a sheet while a
  later one is open over it, the same way it already hid a sheet under a pushed screen. A sheet drawn inside another's
  content (the event's detail opened from a 모집글's step) belongs to that sheet and hides nothing of it. A sheet over
  another shows its scrim at once, since the one under had it down already.
- `screens/party/post-opening.ts` is the one way to open a 모집글 (`openPost`). `PostSheetHost`, in the tabs' layout,
  draws the 모집글 with its join and confirm sheets over the front tab, glass over the map and opaque elsewhere.
- The join sheet is built on the same shared parts as the app's confirm sheets (`BottomSheet`, `SheetTitle`,
  `FloorButtons` with "취소"), so it follows the confirm sheets' look.

Not changed: joining from a card's own 참여하기 (the answer's Plan, the party scene, the chat's Quest card, the map's
card) still joins in place, as decided on 2026-11-30; only the 모집글 opens the room.

## Tests

- `join-sheet-schedule.unit.test.tsx` (new, failed before the change): capture 17's two steps, 10:30 and the event's
  11:00 sent event first, are both listed with 10:30 first; the question titles; the Approval line; no activation line;
  a past step left out; four steps as three and "외 1개".
- `post-sheet-join.unit.test.tsx` (new): join → the 모집글 closes and the room opens; a cancelled join sheet shows the
  모집글 again; an Approval request keeps it; a held 파티 opens the room.
- `events-sheet-back.integration.test.tsx`: the three sheets on the 행사 tab close one at a time with back, each
  showing the one under it; the scrim closes the 모집글 alone.
- `party-find-sheet`, `party-post`, `events-recruiting`, `main-controls`, `main-room` and the other tests that opened
  `/post/<id>` or read the old words were moved to the sheet and the new words.

## Comments

### Agent usage (2026-12-03)

- Agent time: about 2.5 hours, this session alone, much of it waiting on Jest under a heavily loaded Mac. It is an
  estimate.
- Tokens: the session's own totals are not readable from here.
