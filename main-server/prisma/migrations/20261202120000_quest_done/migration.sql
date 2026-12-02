-- A Quest is marked done as a whole (P06 ticket 190): by a Holder for themselves, or by the Leader for every Holder.
-- The marks of done on a step stay in sub_quest_progress until the old server is gone from every pod; a later
-- migration drops it.

-- AlterTable
ALTER TABLE "quests" ADD COLUMN     "done_at" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "quest_holders" ADD COLUMN     "done_at" TIMESTAMP(3);
