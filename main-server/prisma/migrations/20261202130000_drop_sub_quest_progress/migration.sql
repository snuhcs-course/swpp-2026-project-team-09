-- The marks of done on a step from before P06 ticket 190, which no server reads any more, go with their rows.

-- DropForeignKey
ALTER TABLE "sub_quest_progress" DROP CONSTRAINT "sub_quest_progress_sub_quest_id_fkey";

-- DropForeignKey
ALTER TABLE "sub_quest_progress" DROP CONSTRAINT "sub_quest_progress_holder_id_fkey";

-- DropTable
DROP TABLE "sub_quest_progress";
