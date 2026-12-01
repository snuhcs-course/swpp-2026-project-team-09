# 182: The friend sheet at the moment two become Friends

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for the phone)

Native files: none. Releases: an app OTA update for the sheet on the accepting phone; a main-server Release for 오늘's record on both phones and the push to the other one. No migration: `notifications.kind` is a string, and the new kind is one more value.

## What happens now

The one who accepts (an Invite Link opened, a request accepted, two requests crossed, a 파티 member's request accepted) sees only a toast, "○○님과 친구가 됐어요", which says nothing about location. The other side sees nothing: no push and no record in 오늘. New Friends start at "지금 있는 건물" at both ends, each pair sees the lower of the two, and with either Master Switch off only the Timetable shows.

## What changes

The proposal "친구가 된 순간", 가안 with the page's own recommendations ("1 가, 2 가, 3 가").

| Place                             | Was                    | Now                                                                                                                                                                  |
| --------------------------------- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The accepting phone, four ways    | a toast                | the friend sheet: two faces coming together once (0.6 s, still with less motion), "○○님과 친구가 됐어요", "○○님에게 보이는 나" as three cells, what shows now, 확인 |
| The sheet, Master Switch off      | —                      | no "이제 서로 지도에서 볼 수 있어요"; "지금은 전체 위치 공유가 꺼져 있어 시간표만 보여요. 켜기 ›", cells dimmed; 켜기 through the location explanation                   |
| 오늘 › 지난 알림 and 알림, both sides | nothing                | `friends-made`: "○○님과 친구가 됐어요 · 지금 있는 건물까지 서로 보여요" (people icon), which opens the sheet                                                         |
| The other phone                   | nothing                | a push with the same title and the line, which opens the sheet                                                                                                       |

The sheet is one part (`FriendSheet`) with a head passed in, so that a plain friend sheet can reuse it with another head. Its cells are `LevelTrack`, the same as 내 정보 › 위치 공유, and a choice is the same `PUT /friends/:id/level`.

Choices made where the page left it open:

- The paragraph for the other levels follows the page's one for the building: "지금은 시간표만 보여요." and "지금은 내 정확한 위치까지 보여요.", then the same second sentence. It names what the two see now (the lower end), as the 위치 공유 rows do.
- "시간표만" in the sheet asks nothing first (the 위치 끄기 question): the sheet already says what each cell shows, and a second sheet over it would hide it.
- The record's line for a Master Switch off is "시간표만 서로 보여요", for the exact level "정확한 위치까지 서로 보여요", after the page's "지금 있는 건물까지 서로 보여요". The line says what was true at the moment and does not follow later changes; the sheet it opens says what is true now.
- The record is kept for the accepting side too (not ringing), so that both 오늘 tabs have it, as the page asks.
- The push rings at once for the other side; its body is the line with a full stop.
- A record whose Friend is no longer a Friend opens nothing.
- The faces: the Friend's initials on the left with the Friend ring, "나" on the right; no photo.
- The sheet opens after the friend list was read again with the new Friend; if that read fails, nothing opens and nothing is toasted.
- The admin site's befriending keeps no record.

## Acceptance

- [x] Accepting a request opens the sheet in place of the toast, changes the level in place, and 확인 closes it (`friend-moment.integration`).
- [x] With the Master Switch off the sheet says only the Timetable shows, with 켜기, and the cells are disabled (`friend-moment.integration`).
- [x] 오늘's record opens the sheet again (`friend-moment.integration`).
- [x] The new Friend is found by name among those not there before (`friend-sheet-asked.unit`).
- [x] The main server keeps `friends-made` for both by a request, an Invite Link and crossed requests, ringing only the other side, with the Timetable line while a Master Switch is off (`friends-made-notifications.integration`).
- [x] The tests that waited for the toast wait for the sheet's header: friend-requests, friends-add, friends-server, invite-link-cold-start, room-member-requests, usage-friend-actions.

## Comments

### Agent usage (2026-12-02)

- Agent time: about 2 h 30 min in one session (an estimate), much of it waiting on test runs while the Mac's load stood between 25 and 100.
- Tokens: not read out in this session; no subagents.
