# 191: The friend panel's received requests, its footer, and a dot for a waiting request

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for the phone)

Native files: none. Releases: an app OTA update only; no server change. Built on `5.0/P06-187-one-footer-floor` (the footer floor), which must merge first.

It needs a merge of Main once P06-182 (`5.0/P06-182-friend-moment`) lands: both change `requests-screen.tsx`. The resolution, as in the preview branch `preview/friend-182-191`, keeps this ticket's `use-answer.ts` and moves 182's acceptance into it (`useBefriend`, no toast on 수락), so the friend panel's 수락 opens the friend sheet too.

## What happens now

The friend panel shows no received Friend Requests: they are only in 내 정보 › 친구 요청 and in 오늘. Each row under "위치 꺼짐 · N" says "위치 꺼짐" again. The footer is a "공유 설정" link above a full-width glass "+ 친구 추가" under a faint line. Nothing on the map says a request waits.

## What changes

The proposal "퀘스트 목록과 친구 패널", sections 1 and 2, approved ("어 그렇게 진행해").

| Place                          | Was                                         | Now                                                                                                                                                             |
| ------------------------------ | ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Friend panel, under the search | nothing                                     | "받은 요청 · N" on a pale navy block: each row face, name, department, "거절" (outlined) and "수락" (filled); the same place whichever chip is chosen           |
| The block while searching      | —                                           | hidden                                                                                                                                                          |
| The block with no request      | —                                           | absent                                                                                                                                                          |
| More than three requests       | —                                           | two rows and "N개 더 보기", which closes the panel and opens 친구 요청                                                                                          |
| A row under "위치 꺼짐 · N"    | name, department beside it, "위치 꺼짐"     | name, and the department under it                                                                                                                               |
| Footer                         | "공유 설정" link over a glass "+ 친구 추가" | "공유 설정" (outlined) and "＋ 친구 추가" (filled), two buttons of one width on the footer floor (`FooterFloor`), the list fading over it while more lies below |
| The map's 친구 button          | nothing                                     | a red dot without a number at its upper right while a received request waits; its spoken value adds "받은 요청 있음"                                            |

Answering in the panel uses the same accept and decline as 친구 요청 (`screens/friends/use-answer.ts`, moved out of the requests screen), with the same toasts. 친구 요청 and 오늘's notice stay.

The dot reads the same list as 오늘's rows of the requests and their count (`friendRequestsQuery`), so the two go on and off together, from either place. 오늘's badge is unchanged.

Choices made where the proposal left it open:

- "N개 더 보기" opens 친구 요청 rather than unfolding in the panel, so the chips and the Friends stay where they are.
- The dot is the map marks' dot badge (12 across, a white rim of 2) in `color.danger`, the red of 오늘's count.
- The block's ground is `color.blue50`, the board's pale navy. Its title is a `SectionHeader`, as the groups' titles are ("받은 요청 · 3", SemiBold 12 in `inkMuted`, about 6:1 on that ground), after the owner's word on the pictures: not a number in a navy circle.

The sentence before accepting is one, the Invite Link screen's, from `ACCEPT_SAYS` (`screens/friends/words.ts`): 친구 요청 said "수락하면 서로의 위치를 지도에서 볼 수 있어요" and now says "수락하면 친구가 되고, 서로의 위치를 지도에서 볼 수 있어요. 위치 공유는 친구마다 끌 수 있어요.", as the owner decided ("어 맞추도록 해").

## Acceptance

- [x] The block's title is "받은 요청 · N" in the groups' title style (`friend-panel-requests.integration`, failing first).
- [x] The block stands between the search and the chips, with 거절 and 수락 in words, under any chip; hidden while searching; absent with none (`friend-panel-requests.integration`).
- [x] 수락 makes a Friend and the row goes; 거절 drops it without one (`friend-panel-requests.integration`).
- [x] Up to three listed; more show two and the rest's count (`requests-shown.unit`).
- [x] A row under "위치 꺼짐" shows name and department only (`friend-panel-requests.integration`).
- [x] "공유 설정" and "친구 추가" are two buttons of one width on the footer floor (`friend-panel-requests.integration`); `friend-panel.integration` now finds "공유 설정" as a button, not a link.
- [x] The dot shows while a request waits, goes with 오늘's count when the last is answered in the panel or in 친구 요청, and is absent with none (`friend-panel-requests.integration`).
- [x] The sessions emulator on the mock (three requests): the block, the 위치 꺼짐 chip, two after a 거절, 수락 with its toast, none left, and the dot on and off. Pictures in the orchestrator's notes folder, `p06-191/`.
- [ ] The owner's phone.

- [x] 친구 요청 says the Invite Link screen's sentence (`friend-requests.integration`, failing first).

## Comments

### Agent usage (2026-12-02)

- Agent time: about 1 h 30 min in one session (an estimate), including the 182 + 191 preview merge and the emulator pictures; the wait for the emulator is not counted.
- Tokens: not read out in this session; no subagents.
