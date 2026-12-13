# 210: A way from the friend panel to the sent Friend Requests

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; the PR waits for review)

Native files: none. Releases: an app OTA update only; no server change.

## What happens now

The friend panel shows the received Friend Requests under "받은 요청 · n", but nothing in it says the User has sent any. To see or cancel a sent request, the User has to know to go to 내 정보 › 친구 요청.

## What changes

The owner chose option 가 of the friend-manage page on 2026-12-03.

| Place                      | Was                   | Now                                                                               |
| -------------------------- | --------------------- | --------------------------------------------------------------------------------- |
| Received and sent requests | "받은 요청 · n" alone | "받은 요청 · n" with "보낸 요청 n ›" at the right end of the same line            |
| Sent requests only         | nothing               | "보낸 요청 n ›" as one line under the search, above the chips                     |
| No sent requests           | —                     | nothing: the panel is as before                                                   |
| A press on "보낸 요청 n ›" | —                     | closes the panel and opens 친구 요청 (`/me/friends/requests`), where 요청 취소 is |

n counts the sent requests only. The words are navy, as tall as the heading's, with a touch area of at least 44 points; the line never wraps and never pushes the heading.

Not changed: the received requests with 거절 and 수락, the friend moment over the map, the footer's "공유 설정" and "친구 추가", and the 친구 관리 and 친구 요청 screens.

## Acceptance

- [x] With received and sent requests, "보낸 요청 n ›" stands on the "받은 요청 · n" line, n the sent count.
- [x] With sent requests only, it stands alone under the search.
- [x] With no sent request, it is absent.
- [x] A press closes the panel and opens 친구 요청.
- [x] Each of the above has a test that failed before the change.

## Comments

### Agent usage (2026-12-03)

- Agent time: about 40 min in one session (an estimate), from 14:33 to about 15:10 KST, the emulator pictures included; no subagents.
- Tokens, from the session's transcript up to the pictures (14:33–14:55 KST): input 86, output 23,163; cache reads 15,825,030, cache writes 39,934. The minutes after that, opening the PR, are not counted.
