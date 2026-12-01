# 165: Back from a screen a sheet opened returns to that sheet

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for the phone)

Native files: none. Releases: an app OTA update only.

## What happens now

The user's phone on 2026-12-01: 행사 tab → "모집 중인 파티 n" sheet → a 파티's row opens its post (or the room) → back. The sheet is gone, and the event has to be pressed again.

The shared `BottomSheet` draws through `Overlay`, above every screen of the stack, so a sheet left open would cover the screen it pushes. Callers closed the sheet before navigating (`event-sheets.tsx` `onRow` and `onRecruit`, and the place sheet's "지도에서 직접 고르기"). The room's 일정 sheet alone hid itself by hand while the room was behind (`plan-section.tsx`, `useIsFocused`).

## What changes

One mechanism in the shared part: `BottomSheet` hides itself while its own screen is not in front (`useScreenInFront`, from the navigation's focus and blur). It stays open under the pushed screen with its content and scroll, draws nothing, takes no touch and no back button. When back returns to its screen it shows again as it was. Outside a navigator (the catalogue, a part's own test) it counts as in front. So a sheet opens a screen without closing first. The room's hand-made copy goes.

Two more rules, from PR 956's review:

- A sheet opened in a sheet, such as the place sheet in the 일정 sheet, is hidden with it. A sheet's content is drawn in the overlay, out of its screen's navigation, so the outer sheet hands its hidden state down.
- A sheet whose screen is left for another tab is closed (`useScreenLeft`): after 파티 올리기, 보낸 신청 보기, or a room left for the 파티 tab, the 행사 tab or the map is found with no sheet. It stays only for a back.

| Sheet → screen                                                              | Was                             | Now                                                                                              |
| --------------------------------------------------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------ |
| 모집 중인 파티 (행사 tab, map card, an answer's event card) → a 파티's post | closed; back left no sheet      | back returns to the sheet                                                                        |
| 모집 중인 파티 → the User's own room                                        | closed; back left no sheet      | back returns to the sheet                                                                        |
| 모집 중인 파티 → 파티 모집 (the form, or the room of a shared 파티)         | closed; back left no sheet      | back without posting returns to the sheet                                                        |
| Place sheet (파티 만들기, the room's 일정) → 지도에서 직접 고르기           | closed, reopened only on a pick | stays under the map; a pick fills it, back shows it as it was                                    |
| The room's 일정 sheet under the map                                         | hid itself (its own copy)       | the shared part hides it                                                                         |
| The room's place sheet (in the 일정 sheet) → 지도에서 직접 고르기           | closed, reopened only on a pick | hidden with the 일정 sheet; back shows both as they were                                         |
| 모집 중인 파티 → 파티 모집 → 파티 올리기 (the 파티 tab)                     | closed                          | closed; the 행사 tab shows no sheet when pressed again                                           |
| 찾기's post sheet → 수정하기 (the form)                                     | stayed drawn over the form      | hidden under the form; back returns to it (not tested: only when 찾기 lists the User's own post) |

Kept closing on purpose:

| Sheet → screen                                                                        | Why it closes                                      |
| ------------------------------------------------------------------------------------- | -------------------------------------------------- |
| 행사 detail → 모집 중인 파티 (sheet to sheet, the 행사 tab and the map's 자세히 보기) | one sheet replaces the other; no screen is pushed  |
| ConfirmSheet (파티 나가기, 파티 없애기) → back or the 파티 tab                        | the question is answered and the 파티 is gone      |
| The friend panel (+ 친구 추가, 공유 설정, a Friend's 약속 잡기)                       | a side panel, not a sheet: left for its own ticket |

The answer frame on the map is not a sheet: a pushed screen covers it, and back finds it as it was already.

## Acceptance

- [x] 모집 중인 파티 → a post, the User's own room, or 파티 만들기 → back returns to the sheet; the sheet does not show over the pushed screen (`events-sheet-back.integration`, failing before).
- [x] 파티 만들기's place sheet → 지도에서 직접 고르기 → back returns to the sheet with its search (`party-form-place-sheet.integration`, failing before).
- [x] The room › 일정 추가 › 어디서 › 지도에서 직접 고르기: neither sheet shows over the map; back returns to both (`room-place-sheet.integration`, failing before).
- [x] 모집 중인 파티 → 파티 모집 → 파티 올리기 → the 행사 tab again: no sheet (`events-sheet-back.integration`, failing before).

## Comments

### Agent usage (2026-12-01)

- Agent time: about 1 hour 15 minutes in one session, plus 3 minutes of a survey subagent (an estimate), most of it waiting on the tests under a loaded machine.
- Tokens (estimated from the session's context; the session also did tickets 148 and 149, split evenly): input about 8M, of which about 7.8M cache reads and 0.06M cache writes; output about 20k. The survey subagent: about 145k tokens.
