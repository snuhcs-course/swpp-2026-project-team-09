# 23: Room between the 메뉴 head's line and the days

Parent: [A04 spec](../spec.md)
Status: ready-for-human
Blocked by: none. It follows [19](19-menu-head-and-places.md).

Native files: none. Releases: an app OTA update only.

## What happens now

The user's phone, 2026-11-30, after ticket 19: "메뉴 하단의 가로선이랑 날짜 탭들이랑 너무 딱 붙어 있는 것만 수정해서 머지해줘." The day strip (오늘 / 내일 / …) starts right at the line under the 메뉴 head.

## What changes

- The day strip keeps 12 (`space[3]`) under the head's line, the room the 파티 tab's first row leaves: its tabs are 48 high, their words about 13 below the line.
- Nothing else on the screen changes.

## Acceptance criteria

- [x] The day strip's top room is `space[3]`. (`menus-meals-and-head`, new; fails on Main.)
- [x] No native file changes; lint, format and types pass for all of `mobile`.

## Comments
