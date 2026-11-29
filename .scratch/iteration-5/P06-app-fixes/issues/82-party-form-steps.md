# 82: 파티 만들기 lists its 일정, made with the Quest in one go

Parent: [P06 spec](../spec.md)
Status: in-progress (the main server's part built; the app's follows)
Blocked by: None.

Native files: none. Releases: the main server first, then an app OTA update. No migration.

## What happens now

The user on 2026-11-29 ("만들기 시작", decisions 7 and 8 of the party form proposal):

- **One step at making.** 파티 만들기 has one "언제 / 어디서" box. More steps are added only in the room, after making.
- **The room demands a time.** The room's 일정 추가 asks for a time.
- **The words flip.** The form's words turn to 퀘스트 at 인원 1.

The main server makes a Quest with one step only (`POST /quests/own`'s `subQuest`).

## What to build

1. **Main server.** `POST /quests/own` takes `subQuests`: 1 to 20 steps, made in one transaction in the order given. The single `subQuest` of the released app is still taken; both, or neither, is refused with 400 on `subQuests`. A step refused (a Place not in the list) makes nothing. A step's time and place stay optional, as they were.
2. **App** (its own PR, released after the main server):
   - 파티 만들기's "언제 / 어디서" becomes a 일정 list with the room's own row and inline form ("+ 추가", edit, remove), in the order entered. 관련 행사 stays its own row; with an event chosen, the first step is the event's and cannot be edited.
   - A step needs only 내용, so 언제 and 어디서 are optional in the shared form, the room's 일정 추가 too; "시간 미정" / "장소 미정" show where a step has none.
   - The form's words never flip: 파티 만들기, 파티 설정, 어떤 파티인지 소개해 주세요, whatever 인원 is. Only the toast after making says 퀘스트를 만들었어요 when it was made alone. An edit keeps its kind word in the title.

## Acceptance

- [x] The main server makes every step in order, takes the single step, makes nothing when one step is refused, and refuses neither / empty / both (integration tests, failing before).
- [ ] The app's list, optional time and place, and fixed words (the app's PR).

## Comments
