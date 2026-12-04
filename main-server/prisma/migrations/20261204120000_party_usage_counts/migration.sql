-- The usage data of the beta test (P08 ticket 18): how each Holder entered a Quest, and when party_closed was sent for
-- it. Every Quest stored before now is marked as sent, so that the first minute's check sends nothing for 파티 that
-- ended long ago; rows of Holders from before stay empty.

-- CreateEnum
CREATE TYPE "holder_join" AS ENUM ('created', 'directly', 'request', 'invitation');

-- AlterTable
ALTER TABLE "quests" ADD COLUMN     "closed_sent_at" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "quest_holders" ADD COLUMN     "joined_by" "holder_join";

UPDATE "quests" SET "closed_sent_at" = CURRENT_TIMESTAMP;
