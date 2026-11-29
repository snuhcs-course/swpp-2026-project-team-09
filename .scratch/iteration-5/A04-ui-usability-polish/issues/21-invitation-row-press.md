# 21: 오늘's invitation row is one press, with no 거절 or 수락

Parent: [A04 spec](../spec.md)
Status: ready-for-human
Blocked by: none.

Native files: none. Releases: an app OTA update only.

## What happens now

The user's decision of 2026-11-29 ("파티 화면 결정 정리", 가-3): in 오늘's 답할 것, an invitation's row carries 거절 and 수락, which cut its title. The row is to be one press, which opens the invitation as today; the new scene comes later.

## What changes

- An invitation's row in 답할 것 has no buttons. The whole row is the press, as 알림's row is, and opens the invitation on the map, as before.
- The other kinds of row are unchanged.

## Acceptance criteria

- [x] An invitation's row has no 거절 or 수락, and its press opens the invitation. (`today`, changed; fails on Main.)
- [x] The capped list and its "답할 것 N개 모두 보기" stay as they are. (`today`, unchanged but for the 수락 it no longer sees.)
- [x] No native file changes; lint, format and types pass for all of `mobile`.

## Comments
