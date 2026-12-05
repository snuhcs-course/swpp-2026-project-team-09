# 220: A join from the 모집글 screen opens the joined 파티's room

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for review and the phone)

Native files: none. Releases: an app OTA update only.

## What happens now

The user's phone on 2026-12-04 20:07 (demo backlog row 8): 행사 tab → an event with "모집 중인 파티 1" → the 파티's row → its 모집글 → 참여하기 → the confirmation's 참여하기. The join goes through (2/6, the room opens from 내 파티), but under the "… 참여 완료" toast the screen says "파티를 찾을 수 없어요".

The 모집글 screen (`PostScreen`, `/post/<questId>`) finds its post in two lists: the recruiting Quests and the Quests the User holds (`usePost`). A join reads both again. The recruiting list no longer holds a 파티 the User joined, and until the User's Quests come back the post is in neither list, so the screen says "파티를 찾을 수 없어요". The screen was made to stay after a join (2026-11-30: every join button joins in place), so nothing moved the User on.

## What changes

| After confirming 참여하기 on the 모집글 screen | Was                                       | Now                                |
| ---------------------------------------------- | ----------------------------------------- | ---------------------------------- |
| An Open 파티 joined                            | the screen stays; "파티를 찾을 수 없어요" | the 파티's room opens in its place |
| An Approval 파티 asked                         | the screen stays; "신청했어요"            | the same: the request waits        |
| The join refused                               | the screen stays; the toast says why      | the same                           |

`useJoinFlow` takes `onJoined`, called with an Open 파티 joined; only the 모집글 screen passes it. Every other join button still joins in place.

Checked, every way to the same screen: the 행사 tab's recruiting sheet, the map's and the chat's event cards (both through the same sheet), 찾기's cards on the 초대 tab, and a map card's 자세히 (`/post/<id>`) all open `PostScreen`, so all of them now open the room. 찾기's own 모집글 is a sheet (`PostSheet`) that closes before the confirmation opens, so it shows no leftover post.

## Acceptance

- [x] An Open 파티 joined on the 모집글 screen opens its room; a refusal and an Approval request stay (`post-join-room.unit`, the room case failing before).
- [x] The 행사 tab's way to the post joins and lands on the room (checked once locally with an added line in `events-recruiting.integration`, left out of the PR: that file is at the 300-line limit).
- [ ] On the phone: the same steps as row 8 land on the room.

## Comments
