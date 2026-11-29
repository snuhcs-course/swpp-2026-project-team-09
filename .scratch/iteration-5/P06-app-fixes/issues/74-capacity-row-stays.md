# 74: 인원 stays under 비공개, and 인원 1 with nobody invited is a Quest taken alone

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for review)
Blocked by: None.

Native files: none. Releases: an app OTA update only.

## What happens now

The user on 2026-11-29 reported it as a bug: in 파티 만들기, choosing 비공개 makes the 인원 row vanish. It comes from ticket 67, which hid 인원 whenever 비공개 had nobody invited, the case that made a Quest taken alone.

## What to build

- **인원 always shows.** Its floor is 1 under 비공개, 2 under 공개, and raised by the Holders now and the Friends invited, with the grey reason line at the floor as before.
- **Friends raise it.** Under 비공개 any number of Friends can be chosen, and 인원 rises to take them. Unchoosing them brings back the 인원 the User set.
- **What `alone` is now.** It follows from 인원 rather than from a hidden row: 비공개, 인원 1, nobody invited (`staysAlone` in `features/party/making.ts`). For a new Quest it also takes no event; for an edit, a Quest already taken alone.
- **The send.** `makingOf` / `changeOf` are unchanged: alone sends `takenAlone: true` with capacity 1; otherwise the 인원 shown.
- **The edit of a solo Quest.** It opens at 인원 1, its real capacity, not 4. A title-only edit still sends the title alone. A Friend invited raises 인원 to 2, so the PATCH sends `capacity: 2` and the Quest gathers.
- **Switching back and forth.** 인원 1 shows 2 under 공개, the least for 공개, as a floor; back to 비공개 it shows the User's 1 again. Choosing 공개 범위 never writes the User's 인원 (PR 820's review), so a 인원 raised for Friends does not become the User's own.
- **The server.** It already agrees: a Closed Quest takes capacity 1–8, and `takenAlone` takes capacity 1 (`quest-requests.dto.ts`).
- **The words.** 파티 설정 / 퀘스트 설정 and the button keep their rules. They now follow `alone` as above, so under 비공개 they read 퀘스트 once 인원 is 1.

## Checked: rows of the form that leave on a switch

| Row                      | Was                             | Now                                                     |
| ------------------------ | ------------------------------- | ------------------------------------------------------- |
| 인원                     | hidden under 비공개 with nobody | always shown                                            |
| 참여 방식, 게시판        | shown under 공개 only           | unchanged: settings of a post, which 비공개 has none of |
| 친구 초대                | always shown                    | unchanged                                               |
| Text, time, place, event | always shown                    | unchanged                                               |

## Acceptance

- [x] Under 비공개 인원 shows and goes down to 1; at 1 with nobody the button is 퀘스트 만들기, and it makes a Quest taken alone (integration test, failing before).
- [x] 1 → 공개 → 2, back → 1, the User's own (integration test, failing before the review fix).
- [x] Friends chosen past 인원 raise it; unchosen, it comes back; through 공개 범위 too, so a solo Quest's edit saves the title alone (integration tests).
- [x] A solo Quest's edit shows 인원 1; a Friend raises it to 2 (integration test, failing before).

## Comments

### Agent usage (2026-11-29)

- Agent time: about 70 minutes in the app-fixes session over both PRs (#820 and its review follow-up), measured from its transcript (an estimate). The session worked on ticket 76 at the same time, so its steps are split by which ticket they named.
- Tokens: output 63k; input 56M, of which 55.9M cache reads, 102k cache writes and 164 uncached. No subagents.
