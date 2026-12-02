-- A Quest is marked done as a whole by each Holder for themselves (P06 ticket 190), replacing the marks of done on a
-- step, which are deleted.

-- DropForeignKey
ALTER TABLE "sub_quest_progress" DROP CONSTRAINT "sub_quest_progress_sub_quest_id_fkey";

-- DropForeignKey
ALTER TABLE "sub_quest_progress" DROP CONSTRAINT "sub_quest_progress_holder_id_fkey";

-- AlterTable
ALTER TABLE "quest_holders" ADD COLUMN     "done_at" TIMESTAMP(3);

-- DropTable
DROP TABLE "sub_quest_progress";
