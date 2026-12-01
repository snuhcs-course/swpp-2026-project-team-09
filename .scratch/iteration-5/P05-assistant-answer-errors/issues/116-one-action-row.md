# 116: Every answer's actions stand in one row over the input

Parent: [P05 spec](../spec.md)
Status: done

Blocked by: none.

Native files: none. Releases: the app only.

## What happens now

The decision of 2026-12-01 ("AI 답변의 한 틀" 1, 가안): an answer's actions are drawn by four footers and six rows of equal cells. An events answer's 여기로 · 파티 찾기 · 새로 모집, a 파티's 참여하기 · 새로 모집 and a new 파티's 만들고 모집하기 are the last thing in the scroll, out of view at low (the user's phone, `events.jpg`). A Plan taken alone has 길찾기 · 확인 in the card at 1 : 2. A refusal's offers stand in the content, and beside a Lookup every offer after the first is dropped. A room's 예약하기 · 예약 안 함 are in-card pills. A Proposal's main button is drawn twice. A day's Lookup without the model's words keeps its 길찾기 in the card. A 파티 scene's footer has its own buttons, and the User's own 파티 puts 파티 활성화 (main) at the left.

## What changes

- The answer's row over the input draws every action through the cards' `ButtonRow` (`mobile/src/design-system/button-row.tsx`, P06 ticket 142) at `size="bar"`: at most two cells of one width, the main one filled at the right, a secondary outlined at the left, busy dots, disabled, an armed step's round ✕ (`back`), and the two one over the other when their words do not fit. `ChoiceRow` and `ConfirmRow` are gone into it; the "… ›" line is its `ActionRow`.
- Cards that hold their own actions tell them to the row (`act-stage.ts`, now with a secondary action, `busy` and `forShown`): events (같이 갈 파티 · 여기로; 새로 모집 › under the list), 파티 (참여하기, busy and done kept; 새로 모집 › under the list), no 파티 (새로 모집 as the main), a new 파티 (만들고 모집하기; the free Friends stay in the content), a Plan taken alone (길찾기 · 확인, equal; 다시 고르기 and the reason stay in the card), a room, live or waiting for its window (예약 안 함 · 예약하기), a refusal with a main offer (first at the right, second at the left, the rest as rows "… ›"; an even choice of asks stays as cells).
- A refusal beside a Lookup: its second offer at the left, the rest as rows "… ›". A Lookup's main button always stands in the row, a day's too. A Proposal's 수정 / 파티 보기 stands at the row's left and its card draws no buttons while docked.
- A Quest asked to be cancelled or left: 취소하기 / 나가기 at the row's right, outlined in red, named with the Quest's title and start for screen readers; the card keeps the title and start as a line. Like every main, it gives way while the keyboard is up.
- The 파티 scenes' footers (invitation, own 파티, recruiting) draw `ButtonRow`: 거절 · 수락, 관리 · 파티 활성화, 참여하기.
- Unchanged: what changes the question (relax, kind chips, 다시 고르기, asks, picks); 다시 시도; the guide's footer (another ticket); a seat card that is not the answer on screen.

## Acceptance

- [x] An events answer shows 같이 갈 파티 · 여기로 in the row over the input and 새로 모집 › under its list (`answer-events.integration`, changed; failing before).
- [x] A day Lookup's main stands in the row, not in the card (`answer-lookup-words.integration`, new; failing before).
- [x] 취소하기 stands in the row in red with the Quest's title and start as a line (`answer-leave-quest.integration`, changed; failing before).
- [x] Every test that pinned the old places is changed to the new ones (listed in the PR).

## Comments
