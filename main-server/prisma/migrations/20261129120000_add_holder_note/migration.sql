-- AlterTable
ALTER TABLE "quest_holders" ADD COLUMN     "note" TEXT,
ADD COLUMN     "noted_at" TIMESTAMP(3);

-- A Holder Note is 1 to 40 characters with the time it was written, or neither.
ALTER TABLE "quest_holders" ADD CONSTRAINT "quest_holders_note_check" CHECK (
  ("note" IS NULL) = ("noted_at" IS NULL) AND char_length("note") BETWEEN 1 AND 40
);
