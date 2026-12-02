# 190: A Quest is marked done as a whole, and the Quest list's new shape

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built on `5.0/P06-190-quest-done`, on top of `5.0/P06-180-quest-screen`; waits for the user's phone check, no PR yet)
Blocked by: 180 (the same Quest list screen).

Native files: none. Releases: an app OTA update and the main server, with one migration that deletes the old marks of
done on a step.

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

Built in their simple form and easy to change: done is each Holder's own (5), and a timed Quest whose time passed is
left as it is (8).

## What changes

- Main server: `QuestHolder.doneAt`, `POST`/`DELETE /quests/:questId/done` (204; 404 `QUEST_NOT_FOUND` for a
  non-Holder, 409 `CLASS_QUEST` for a class; a change signals `quests-changed` to the User alone), `done` on the Quest
  as the reader reads it. A done Quest is still listed. Migration `20261202120000_quest_done` adds `done_at` and drops
  `sub_quest_progress`.
- App: `src/screens/quests/quest-row.tsx` (the row and its circle), `quests-screen.tsx` (opaque, chips with 혼자, the
  완료 fold, Reanimated moves, the footer), `src/features/quests/use-quest-done.ts` (the 0.7 s hold, the optimistic
  move and its undo on a refusal), `ListRow`'s `faded`, `QuestRound`'s flag. On the map a done Quest has no mark,
  card, way, row or next-Quest route; its own card has "완료" outlined left of "퀘스트 보기". `footer-floor.tsx` is
  taken as it is on P06-187 for `FloorButtons`.

## Not checked on a phone

The motion (the 0.7 s hold, the row closing in 0.2 s, the rows below moving up, the fold title fading in), the
circle's size and hit area, and the mark leaving the map were checked only by the tests.

## Tests red on 5.0/Main too

The nine of ticket 180 are unchanged; of the files this ticket ran, these failed and fail on Main as well:

- `__tests__/quests-screen.integration.test.tsx`: "closes it and opens the Quest's scene on the map for any other row"
- `__tests__/features/screen-data.integration.test.tsx`: "has a card for the Global Event, the Party, the Shared Quest…"
- `__tests__/main-lists.integration.test.tsx`: "opens nothing when the card was closed or another was asked for…"

## Comments

### Agent usage (2026-12-02)

- Agent time: about 1 hour 45 minutes, this session and one server subagent working at the same time. It is an
  estimate.
- Tokens: the server subagent used about 194,000 tokens in all, without a split of input and output or of cache reads
  and writes. The session's own totals are not readable from here.
