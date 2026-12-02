# 190 (server): The marks of done on a step are dropped

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; released only after [190-quest-done-server](190-quest-done-server.md) is out on every pod)
Blocked by: [190-quest-done-server](190-quest-done-server.md), whose branch this one is built on.

Native files: none. Releases: the main server, with one migration.

## Why it waits

The server from before P06 ticket 190 reads `sub_quest_progress` on every `GET /quests`. `5.0/P06-190-quest-done-server` leaves the table in place, unread and unwritten, so old and new pods can run side by side during its rollout and after a rollback to the old server. Only once that release runs on every pod, and a rollback to a server from before it is no longer planned, does the table go.

## What the branch carries

`5.0/P06-190-drop-step-progress`, on top of `5.0/P06-190-quest-done-server`, changes `main-server/` only:

- The `SubQuestProgress` model and its back-relations (`QuestHolder.progress`, `SubQuest.progress`) are removed from `prisma/schema.prisma`. No code read them.
- A new migration, `20261202130000_drop_sub_quest_progress`, drops the table with its rows. It is Prisma's own output from the first branch's schema:

```sql
-- The marks of done on a step from before P06 ticket 190, which no server reads any more, go with their rows.

-- DropForeignKey
ALTER TABLE "sub_quest_progress" DROP CONSTRAINT "sub_quest_progress_sub_quest_id_fkey";

-- DropForeignKey
ALTER TABLE "sub_quest_progress" DROP CONSTRAINT "sub_quest_progress_holder_id_fkey";

-- DropTable
DROP TABLE "sub_quest_progress";
```

- The README's storage paragraph no longer names the table.

## Acceptance

- [x] All migrations apply in order, and the Quest tests pass without the table (`quest-done.integration`, `quests.integration`, `quest-drop.integration`).
- [ ] Released only after `5.0/P06-190-quest-done-server` is out on every pod.

## Comments

### Agent usage (2026-12-02)

- Agent time: about 15 minutes, counted in [190-quest-done-server](190-quest-done-server.md)'s usage (an estimate).
- Tokens: counted in [190-quest-done-server](190-quest-done-server.md)'s usage.
