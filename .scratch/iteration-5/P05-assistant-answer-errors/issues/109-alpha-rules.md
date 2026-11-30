# 109: The Alpha test's questions read as the sheet means them

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none. Releases: the main server only; no app change.

## What happens now

A read-only check of the Alpha Testing sheet's scenarios S4 and S5 on 2026-11-30 found four things on the server:

- **"내일 저녁 배드민턴 파티 있어?":** the 저녁 window (17:00–22:00) was given only before making a 파티, so a search to join could take all of tomorrow.
- **A new 파티 at 저녁 alone:** the frame rules gave it no start, so planNewQuest asked the time.
- **"수업 사이에 갈 수 있는 파티 있어?"** after the last Class, or on a day with none: no rule said what to do.
- **"오늘 점심 누구 돼?" after 14:30:** findFreeFriends answered `found` with nobody, which reads as "nobody is free".
- **"지은이랑 밥":** resolveFriend matched no Friend, because of the 이 ending.

## What to build

- One rule line in `FRAME_SEARCH_RULES` for every search: a named time is a window, with 아침 07:00–11:00, 점심 11:00–16:00 and 저녁 17:00–22:00. A new 파티 with only one of them starts at 08:00, 12:00 or 18:00. The same line under making a 파티 goes.
- One rule line in the 공강 rules: "수업 사이" with no item left today, or none today, is said in a clause, and what is left of the day is searched.
- findFreeFriends answers none, "over already today", for a meal or window that has ended.
- resolveFriend takes a name ending in 이 without it, when it matches nobody as it is.

## Acceptance criteria

- [x] Unit test `alpha-rules`: each case fails on Main.

## Comments
