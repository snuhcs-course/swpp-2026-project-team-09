# 203: Every confirm sheet in one frame: a grey 취소, equal widths, red only for what cannot be undone

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built on `5.0/P06-203-confirm-sheets`, on top of `5.0/P06-202-activation-off-own`; a preview
branch, no PR yet)
Blocked by: 202 (built on it, and through it on 198).

Native files: none. Releases: an app OTA update only.

## What happens now

The owner's phone captures of 2026-12-03 (12, 15, 16; his points 18, 20, 22): "버튼이 되게 못생겼네" (a red-outlined
파티 나가기 beside a grey-outlined 취소), "이런 화면도 있구나 좀 못생겼네", and a narrow 취소 beside a wide confirm. Section 5 of the
approved proposal page draws the final sheets.

## What changes

| Was | Now |
|---|---|
| 취소 outlined (white, grey rim), as wide as its words; the confirm filling the rest | 취소 a grey fill (`color.fillMuted` = `#EEF0F4`, a new `muted` Button variant), ink words, no outline; the two buttons the same width |
| The confirm red-outlined (`danger`) for any step that stops something | Filled red with white words for a step that cannot be undone (삭제, 나가기, 내보내기, 신청 취소); navy for the rest (활성화, 끄기, 넘기기, 요청, 켜고 활성화, 나가고 참여) |
| 파티 나가기: "내 파티 목록에서 사라져요." / 파티 나가기 | "파티에서 나갈까요?" / "내 퀘스트에서 빠져요. 파티는 그대로 남아요." / 나가기 |
| 삭제: "멤버 N명의 퀘스트에서도 사라져요. 모집글도 내려가요." / alone "사라져요." | "멤버 N명의 퀘스트에서도 사라지고, 모집글도 내려가요." (without a post "…사라져요."); alone "내 퀘스트 목록에서 사라져요." |
| The room's 내보내기, 파티장 넘기기 and 친구 요청 asked in a centred dialog | The same shared sheet, words unchanged (no body line) |

The places that use the shared sheet (`screens/room/confirm-sheet.tsx`), each changing its look:
- The room: 삭제하기, 파티 나가기, 파티 활성화 (`openAsk`), 활성화 끄기 (`offAsk`), 나도 참여 beside another Party (`joinAsk`),
  전체 위치 공유를 켤까요? (`masterAsk`), and now 내보내기, 파티장 넘기기, 친구 요청.
- The map's 활성 파티 for a Party with no Quest (`use-active-party-room.tsx`, 활성화 끄기).
- 내 정보's 파티 켜기 (`party-on-button.tsx`), 파티 tab's 내 파티 strip (`mine-tab.tsx`), 찾기 (`find-tab.tsx`, 신청 취소),
  보낸 신청 (`invites-tab.tsx`, 신청 취소), and the 모집글 (`post-screen.tsx` / `post-footer.tsx`, 신청 취소).

Not changed: the join confirm sheet (P06-201's), the app's centred `Dialog` (로그아웃, 앱 업데이트 and the like), and the
other footers' `FloorButtons`.

## Tests

- New, failing before: `confirm-sheet.unit` (취소 a grey fill with no outline; two equal halves; red fill for a danger
  step, navy otherwise).
- Swept: `party-gone`, `room-people` (나가기 and its words), `taken-alone-counts` and `room-wireframe` (삭제's words).
  `room-member-row` and `room-member-requests` read the questions by their head and buttons, which the sheet keeps.
- Locally: lint, format and types clean; `confirm-sheet.unit` passes; the rest runs in CI.

## Comments

### Agent usage (2026-12-03)

- Agent time: about 25 minutes, this session alone. It is an estimate.
- Tokens: the session's own totals are not readable from here.
