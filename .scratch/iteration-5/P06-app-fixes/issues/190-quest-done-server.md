# 190 (server): A Quest is marked done as a whole

Parent: [P06 spec](../spec.md)
Status: ready-for-human (the first half is merged as PR 988 and released in `26.12.02-14`; the own-only follow-up below is in review)

Native files: none. Releases: the main server, with one migration. The app's half of ticket 190 is on `5.0/P06-190-quest-done` and is released after this one.

## What the branch carries

`5.0/P06-190-quest-done-server`, cut from `5.0/Main`, changes `main-server/` only:

- **Done for a whole Quest.** `POST /quests/:questId/done` and `DELETE /quests/:questId/done` answer 204. A mark is always the presser's own (`quest_holders.done_at`), Leader or member, and only they undo it: "a ✓ only ever changes the list of the person who pressed it". A Quest taken alone works the same way, with its one Holder's own mark. A repeat changes nothing. A mark stays when its Holder is handed the Leader's role or becomes Leader because the Leader left, and its Holder can still undo it. A non-Holder gets 404 `QUEST_NOT_FOUND`, and a Class Quest gets 409 `CLASS_QUEST`. A change sends `quests-changed` to the presser alone. No push and no Notification are sent. Ending a 파티 for everyone stays `파티 없애기` (`POST /quests/:questId/end`).
- **The Quest DTO.** `done` is true when the reader's own mark is set, and false for a Class Quest. Done does not end a Quest and changes nothing of listing, recruiting, ending or Parties.
- **The per-step done is removed:** the routes `POST` and `DELETE /quests/:questId/sub-quests/:subQuestId/done`. A Sub Quest's `done` stays in the answer, always `false` (below). The `sub_quest_progress` table and its model stay, unread and unwritten, because the server running now reads the table on every `GET /quests`: old pods would answer 500 during the rollout, or after a rollback, if it were gone. The drop comes later, in `5.0/P06-190-drop-step-progress` ([190-drop-step-progress](190-drop-step-progress.md)), released only once this server is out on every pod.
- **Ended today stays listed.** `GET /quests` also lists a stored Quest whose last end, of its steps not cancelled, is on today's date in Korea. Nothing is stored. A step moved later makes the Quest not ended again. Class Quests, recruiting, Party opening and the Assistant's lookups are unchanged.
- **Attending taken alone.** `POST /quests` takes an optional `takenAlone`. With `true`, a new Quest for the Global Event is taken alone: capacity 1, `takenAlone`, and no 파티 made, so `party_creation_completed` is not sent. A Quest the User took alone for the event stays alone. One that is not taken alone is answered as it is. Without the field, nothing changes. This needs no migration.

## Safe for the released app

The app on phones now is `5.0/Main`'s `mobile/`.

- **What its answer check requires.** `isSubQuest` in `mobile/src/api/server/answers.ts` requires a boolean `done` on every Sub Quest. Without it, every Quest answer would be refused. The server keeps `done` on every Sub Quest, always `false`. A step the User had marked done before this release reads not done in the old app, and that is the only change it can see.
- **No strict checks on unknown fields.** `isQuest` (`quest-answers.ts`) and `isSubQuest` check named fields only. No `*answers*.ts` in `mobile/src/api/server/` rejects an unknown field. The new `done` on a Quest, and the dropped fields, change nothing for it. The Quest's `takenAlone` is already read as optional.
- **The removed routes.** The released client still defines `markSubQuestDone` and `unmarkSubQuestDone` (`api/client.ts`, `api/server/room-client.ts`, `api/mock/room.ts`). No screen, feature or other module of `mobile/src` calls them, so removing the routes breaks nothing on phones.
- **Attend.** The released app never sends `takenAlone` to `POST /quests`, so its attending is unchanged.

## Own-only marks (2026-12-03)

PR 988 first shipped a Leader's mark for every Holder, on `quests.done_at`, which only the Leader undid. A review of the app's half found that a member who marked done and then became Leader could not undo their own mark. The rule was made simpler instead of patched: every mark is the presser's own. The follow-up branch `5.0/P06-190-done-own-only-server` changes `main-server/` only and needs no migration:

- `QuestDoneService.mark` reads and writes only the caller's `quest_holders.done_at` and signals only the caller.
- The DTO drops `doneForAll` and no longer reads `quests.done_at`. No released app reads `doneForAll`: `5.0/Main`'s `mobile/` never mentions it.
- `quests.done_at` stays in the schema, unread and unwritten, so a pod of `26.12.02-14` beside the new one keeps working. It is dropped on `5.0/P06-190-drop-step-progress`, with `sub_quest_progress`, once this server is out on every pod. A Leader's mark already stored there is no longer shown to anyone.

## Migration

`20261202120000_quest_done`, Prisma's own output from `5.0/Main`'s schema. It only adds columns, so the old server keeps working beside the new one.

```sql
-- A Quest is marked done as a whole (P06 ticket 190): by a Holder for themselves, or by the Leader for every Holder.
-- The marks of done on a step stay in sub_quest_progress until the old server is gone from every pod; a later
-- migration drops it.

-- AlterTable
ALTER TABLE "quests" ADD COLUMN     "done_at" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "quest_holders" ADD COLUMN     "done_at" TIMESTAMP(3);
```

## Acceptance

- [x] Every mark and undoing is the presser's own, Leader or member. A Leader's mark does not show done for another Holder and signals only the Leader. A member who marked done and then became Leader, by a hand-over or by the Leader leaving, can undo the mark (`quest-done.integration`, failing before).
- [x] A Quest that ended today is in `GET /quests` until the day ends in Korea and in no recruiting list. One moved later is listed as not ended (`quest-list-ended-today.integration`, `listed-quest.unit`, failing before).
- [x] Attending taken alone makes, keeps or hands back the Quest as described, and counts no 파티 made (`attend-taken-alone.integration`, failing before).
- [x] A Sub Quest's `done` is always `false` (`quest-done.integration`, `quests.integration`, `own-quests.integration`, `class-quests.integration`, `sub-quests.integration`).

## Comments

### Agent usage (2026-12-02)

- Agent time: about 2 hours 30 minutes over one session's subagent work in two worktrees (an estimate).
- Tokens: about 9.5 M input, of which about 9.0 M cache reads and 0.4 M cache writes, and about 0.12 M output, for this subagent. This is an estimate from the session's length: the subagent cannot read its own counters. The coordinator's share is not included.

### Agent usage (2026-12-03)

- Agent time: about 25 minutes of one session for the own-only follow-up, server (PR 995) and app (PR 990) together (an estimate from the transcript, gaps over 5 minutes left out). The same figures stand under both halves of ticket 190 and count once.
- Tokens: about 13.5 M input, of which about 13.3 M cache reads, 0.17 M cache writes and under 1,000 uncached, and about 0.05 M output. No subagents.
