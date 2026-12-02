# 190 (server): A Quest is marked done as a whole

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; the main server is released alone, before the app of ticket 190)

Native files: none. Releases: the main server, with one migration. The app's half of ticket 190 is on `5.0/P06-190-quest-done` and is released after this one.

## What the branch carries

`5.0/P06-190-quest-done-server`, cut from `5.0/Main`, changes `main-server/` only:

- **Done for a whole Quest.** `POST /quests/:questId/done` and `DELETE /quests/:questId/done` answer 204. The Leader's mark is for every Holder (`quests.done_at`): a Quest taken alone goes this way too, since its one Holder leads it. A member's mark is their own (`quest_holders.done_at`). The Leader's undoing leaves a member's own mark. A member's undoing never removes the Leader's. A repeat changes nothing. The Leader's mark stays when the role is handed over. A non-Holder gets 404 `QUEST_NOT_FOUND`, and a Class Quest gets 409 `CLASS_QUEST`. A change of the Leader's mark sends `quests-changed` to every Holder, and a member's change sends it to that member alone. No push and no Notification are sent.
- **The Quest DTO.** `done` is true when the reader's mark or the Leader's mark is set. `doneForAll` is true when the Leader's mark is set. Both are false for a Class Quest. Done does not end a Quest and changes nothing of listing, recruiting, ending or Parties.
- **The per-step done is removed:** the routes `POST` and `DELETE /quests/:questId/sub-quests/:subQuestId/done`. A Sub Quest's `done` stays in the answer, always `false` (below). The `sub_quest_progress` table and its model stay, unread and unwritten, because the server running now reads the table on every `GET /quests`: old pods would answer 500 during the rollout, or after a rollback, if it were gone. The drop comes later, in `5.0/P06-190-drop-step-progress` ([190-drop-step-progress](190-drop-step-progress.md)), released only once this server is out on every pod.
- **Ended today stays listed.** `GET /quests` also lists a stored Quest whose last end, of its steps not cancelled, is on today's date in Korea. Nothing is stored. A step moved later makes the Quest not ended again. Class Quests, recruiting, Party opening and the Assistant's lookups are unchanged.
- **Attending taken alone.** `POST /quests` takes an optional `takenAlone`. With `true`, a new Quest for the Global Event is taken alone: capacity 1, `takenAlone`, and no 파티 made, so `party_creation_completed` is not sent. A Quest the User took alone for the event stays alone. One that is not taken alone is answered as it is. Without the field, nothing changes. This needs no migration.

## Safe for the released app

The app on phones now is `5.0/Main`'s `mobile/`.

- **What its answer check requires.** `isSubQuest` in `mobile/src/api/server/answers.ts` requires a boolean `done` on every Sub Quest. Without it, every Quest answer would be refused. The server keeps `done` on every Sub Quest, always `false`. A step the User had marked done before this release reads not done in the old app, and that is the only change it can see.
- **No strict checks on unknown fields.** `isQuest` (`quest-answers.ts`) and `isSubQuest` check named fields only. No `*answers*.ts` in `mobile/src/api/server/` rejects an unknown field. The new `done` and `doneForAll` on a Quest, and the dropped fields, change nothing for it. The Quest's `takenAlone` is already read as optional.
- **The removed routes.** The released client still defines `markSubQuestDone` and `unmarkSubQuestDone` (`api/client.ts`, `api/server/room-client.ts`, `api/mock/room.ts`). No screen, feature or other module of `mobile/src` calls them, so removing the routes breaks nothing on phones.
- **Attend.** The released app never sends `takenAlone` to `POST /quests`, so its attending is unchanged.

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

- [x] The Leader's mark and undoing are for every Holder, a member's for that member. A member who marked their own stays done after the Leader undoes it. Signals go as described (`quest-done.integration`, failing before).
- [x] A Quest that ended today is in `GET /quests` until the day ends in Korea and in no recruiting list. One moved later is listed as not ended (`quest-list-ended-today.integration`, `listed-quest.unit`, failing before).
- [x] Attending taken alone makes, keeps or hands back the Quest as described, and counts no 파티 made (`attend-taken-alone.integration`, failing before).
- [x] A Sub Quest's `done` is always `false` (`quest-done.integration`, `quests.integration`, `own-quests.integration`, `class-quests.integration`, `sub-quests.integration`).

## Comments

### Agent usage (2026-12-02)

- Agent time: about 2 hours 30 minutes over one session's subagent work in two worktrees (an estimate).
- Tokens: about 9.5 M input, of which about 9.0 M cache reads and 0.4 M cache writes, and about 0.12 M output, for this subagent. This is an estimate from the session's length: the subagent cannot read its own counters. The coordinator's share is not included.
