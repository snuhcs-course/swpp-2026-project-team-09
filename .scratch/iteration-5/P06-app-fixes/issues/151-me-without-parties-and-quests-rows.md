# 151: 내 정보 without 참여 중인 파티 and 내 퀘스트

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for the phone)
PRs: #931 (merged as P06-142; renumbered 151, since #926 had 142 first).

Native files: none. Releases: an app OTA update only.

## What happens now

내 정보's activity card has four rows: 친구 관리, 참여 중인 파티, 내 퀘스트, and 관심사. 참여 중인 파티 pushes `/me/parties`,
the 파티 tab's 내 파티 list again; 내 퀘스트 opens the Quest list on the whole screen in a white variant, the same list
the map's Quest list opens on glass. The owner decided on 2026-12-01 to remove both rows: each repeats a place the app
already has.

## What changes

| Place                              | Was                                                   | Now                                                  |
| ---------------------------------- | ----------------------------------------------------- | ---------------------------------------------------- |
| 내 정보's activity card            | 친구 관리, 참여 중인 파티 {n}, 내 퀘스트, 관심사 {n}  | 친구 관리, 관심사 {n}                                |
| `/me/parties` (참여 중인 파티)     | a screen above the tabs                               | gone; nothing else linked to it                      |
| The Quest list on the whole screen | white from 내 정보, on glass with `?over=map`         | on glass always; the map opens it at `/quests`       |
| Root README, Parties               | "참여 중인 파티 on 내 정보 opens 내 파티 as a screen" | removed                                              |
| `mobile/README.md`, 내 정보's rows | the four rows                                         | two rows; Parties are 내 파티, Quests the Quest list |

## Acceptance

- [x] `me.integration`: 내 정보 has no 참여 중인 파티 and no 내 퀘스트 (failing before).
- [x] Tests of the removed rows, screen, and white variant are removed or re-pointed.
- [ ] On the phone: 내 정보 from top to bottom; the map's Quest list still opens on glass.

## Comments

### Agent usage (2026-12-01)

- Agent time: about 1 h 30 min in one session, an estimate; most of it went on jest runs under a load average near 17.
- Tokens: this session's tools do not report its input and output tokens, or the cache reads and writes, so none are recorded here. No subagents were used.
