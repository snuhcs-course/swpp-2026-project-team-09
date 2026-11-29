# 79: A row's control at its end stands on the row's middle

Status: ready-for-human
Blocked by: nothing.

Native files: none. Releases: an OTA update.

## What was wrong

- The user (2026-11-29): in a Quest's room (header "파티"), under "초대 중 1", the "초대 취소" button stood higher than the row's face and name. In his capture the button's centre was about 33 px above the row's centre.
- A word button hugs its words with `alignSelf: 'flex-start'` (`button.tsx`, `hug`). In a column that keeps it to its words' width, but right under a row it puts the button at the row's top, and the row's `alignItems: 'center'` cannot undo it. In the room's person row (64 high) a 40-point button stood 12 points high, about 31 px.
- The member rows did not show it: their icons stand in a view of their own, which the row centres.

## What changes

- A row's control at its end is held in `Trailing` (design system), which stands on the row's middle and sets its controls side by side, centred.
- The room's person row (`PersonRow`) and the list row (`ListRow`'s `trailing`) hold their controls in it, and so does the sent request's "신청 취소" in 파티 → 초대.

## Sweep

| Row | Control | Was | Now |
|---|---|---|---|
| Room, 초대 중 (`PersonRow`) | 초대 취소 | at the row's top, 12 points high | the row's middle |
| Room, 참여 신청 (`PersonRow`) | 거절, 수락 | at the row's top | the row's middle |
| Room, 멤버 (`PersonRow`, `MemberControls`) | crown, remove | the row's middle | unchanged |
| 파티 → 초대, 보낸 신청 | 신청 취소 | at the row's top | the row's middle |
| 친구 추가, the Friend found (`ListRow`) | 친구 추가 | at the row's top when the row is taller than the button | the row's middle |
| 관심사 (`ListRow`) | 지우기 | as 친구 추가 | the row's middle |
| 관정도서관 로그인 (`ListRow`) | 로그인 | as 친구 추가 | the row's middle |
| 프라이빗 존 panel (`ListRow`) | its button | as 친구 추가 | the row's middle |
| 친구 요청 (`ListRow`, buttons in a view) | 거절, 수락 | the row's middle | unchanged |
| 친구 목록, 친구 초대 sheet (`FriendRow`) | the check | the row's middle | unchanged |

## Acceptance criteria

- [x] The room's person row holds "초대 취소", and with a long name "거절" and "수락", in a part that is not set to the row's top; so does a list row's button. (`trailing-centred`, new; fails on Main.)
- [x] `list-row`'s line cases find the row itself, not the button's parent.
- [ ] On the phone, in the preview build.
- [x] No native file changes; lint, format and types pass for all of `mobile`.
