# 190: A Quest is marked done as a whole, and the Quest list's new shape

Parent: [P06 spec](../spec.md)
Status: ready-for-human (PR 990 on `5.0/P06-190-quest-done`; its server half is PR 988, released in `26.12.02-14`, and the own-only follow-up PR 995)
Blocked by: 995 (the server's own-only marks), released before this app's OTA.

Native files: none. Releases: an app OTA update, after the main server of PR 988 (which adds the two `done_at` columns
only) and PR 995 (own-only marks, no migration).

## What happens now

On 2026-12-02 the user approved the Quest list and done pages (artifacts Dhx6W83mPL71vuw8RdCvMy, "제안의 흐름", and
BDNK9epRJ4sttkeKGe3e1B, section 1). Decided:

1. The Quest list stays a whole screen and is opaque, not glass.
2. A row ends in an empty circle; a press marks the Quest done. The start stands left of the circle. A press on the
   row still opens the card or the scene.
3. A done Quest goes to "완료 · N" at the bottom, folded; opened, its rows are dimmed with a filled ✓, whose press
   undoes it.
4. A class has no circle.
6. The old per-step done is removed: its two routes, the Sub Quest's `done`, and the `sub_quest_progress` table.
7. One filled "퀘스트 만들기" under the list, a "혼자" chip after 강의 and 파티, a flag for a Quest taken alone, and no
   "시간 미정" at a row's end.

Decided later the same day:

5. A ✓ only ever changes the list of the person who pressed it (decided 2026-12-03, replacing a Leader's mark for
   every Holder): Leader or member, the circle marks the Quest done for the presser alone, and a press on their ✓
   takes it back. A Quest taken alone works the same way. Ending a 파티 for everyone stays "파티 없애기".
8. A timed Quest whose end passed goes to "완료" by itself, with nothing stored: `GET /quests` lists the Quests that
   ended today in Korea, and they leave at midnight. Its ✓ looks the same and does nothing on a press.
   The make button takes the 파티 tab's pencil.

## What changes

- Main server (ticket [190 server](190-quest-done-server.md)): `QuestHolder.doneAt`, each Holder's own mark,
  `POST`/`DELETE /quests/:questId/done` (204; 404 `QUEST_NOT_FOUND` for a non-Holder, 409 `CLASS_QUEST` for a class;
  `quests-changed` to the presser alone), `done` on the Quest. A done Quest is still listed, and so is one whose last
  step ended today in Korea (`isListed`). Migration `20261202120000_quest_done` only adds the `done_at` columns;
  `20261202130000_drop_sub_quest_progress` on `5.0/P06-190-drop-step-progress` drops `sub_quest_progress`, and
  `quests.done_at`, unused since PR 995, goes with it.
- App: `src/screens/quests/quest-row.tsx` (the row and its circle), `quests-screen.tsx` (opaque, chips with 혼자, the
  완료 fold, Reanimated moves, the footer), `src/features/quests/use-quest-done.ts` (the optimistic
  move and its undo on a refusal), `ListRow`'s `faded`, `QuestRound`'s flag. On the map a done Quest has no mark,
  card, way, row or next-Quest route; its own card has "완료" outlined left of "퀘스트 보기". `footer-floor.tsx` is
  taken as it is on P06-187 for `FloorButtons`.

Also on this branch (decided 2026-12-02): the Quest list's 퀘스트 만들기 opens `/party-form?alone=1`, which starts
비공개 for one and goes back to the list once made; a new Quest with an event, 비공개, 인원 1 and nobody invited is a
Quest taken alone, its button 퀘스트 만들기, attending with `takenAlone` (the server part is on
`5.0/P06-190-quest-done-server`); 내 파티 leaves out a 파티 that ended today unless its Party is on, and its tab's count
counts the same 파티 (`heldParties`).

The server part is released first from `5.0/P06-190-quest-done-server` (adds the two `done_at` columns only), and
`sub_quest_progress` is dropped later from `5.0/P06-190-drop-step-progress`; see their notes.

The own-only rule of 2026-12-03 removed the app's `doneForAll`, `done-mark.ts` and the ✓ that did nothing on a member's
press: every ✓ marked by hand undoes on a press, and only a row ended by time keeps a ✓ that does nothing.

On the owner's phone (2026-12-02, "잘 되네") two changes followed: the row folds into 완료 at once, with no 0.7 s
hold (so a second press no longer takes it back; undo is the ✓ in 완료), and the untimed group's title counts its rows,
"시간 미정 · N", as 완료's does. After the next check ("체크되는 표시까지는 보고 접혔으면 하네") the ✓ shows for a beat of 0.28 s
before the fold, the request going at once and a second press in the beat doing nothing; the undo mirrors it.

## Not checked on a phone

The motion (the row closing in 0.2 s, the rows below moving up, the fold title fading in), the
circle's size and hit area, and the mark leaving the map were checked only by the tests.

An ended class still leaves the Quest list.

## Tests red on 5.0/Main too

The nine of ticket 180 are unchanged; of the files this ticket ran, these failed and fail on Main as well:

- `__tests__/quests-screen.integration.test.tsx`: "closes it and opens the Quest's scene on the map for any other row"
- `__tests__/features/screen-data.integration.test.tsx`: "has a card for the Global Event, the Party, the Shared Quest…"
- `__tests__/main-lists.integration.test.tsx`: "opens nothing when the card was closed or another was asked for…"

## Comments

### Agent usage (2026-12-02)

- Agent time: about 3 hours 15 minutes, this session and one server subagent working at the same time, with the
  P06-180 fixes of the same afternoon apart. It is an estimate.
- Tokens: the server subagent used about 432,000 tokens in all over its two runs, without a split of input and output
  or of cache reads and writes. The session's own totals are not readable from here.

### Agent usage (2026-12-03)

- Agent time: about 25 minutes of one session for the own-only follow-up, server (PR 995) and app (PR 990) together (an estimate from the transcript, gaps over 5 minutes left out). The same figures stand under both halves of ticket 190 and count once.
- Tokens: about 13.5 M input, of which about 13.3 M cache reads, 0.17 M cache writes and under 1,000 uncached, and about 0.05 M output. No subagents.
