-- Whether a Global Event's time of day is known (P05-130). Every stored event keeps true, as it is shown today.
ALTER TABLE "global_events" ADD COLUMN "time_of_day_known" BOOLEAN NOT NULL DEFAULT true;
