-- P06 ticket 214: the attending Sub Quest may keep a time of its own, set by a Holder on its Global Event's day; its
-- title and place stay the event's. With no time it follows the event's.
ALTER TABLE "sub_quests" DROP CONSTRAINT "sub_quests_attending_check";
ALTER TABLE "sub_quests" ADD CONSTRAINT "sub_quests_attending_check" CHECK (
    "attending" = ("title" IS NULL)
    AND NOT ("attending" AND ("place_id" IS NOT NULL OR "latitude" IS NOT NULL))
);
