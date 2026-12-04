-- A post's own title and each session's name, from which the sittings' titles are computed. Old rows stay empty.
ALTER TABLE "source_posts" ADD COLUMN "title" TEXT;

ALTER TABLE "source_post_sessions" ADD COLUMN "name" TEXT;

-- Whether a Global Event's time of day is known (P05-130). Every stored event keeps true, as it is shown today.
ALTER TABLE "global_events" ADD COLUMN "time_of_day_known" BOOLEAN NOT NULL DEFAULT true;
