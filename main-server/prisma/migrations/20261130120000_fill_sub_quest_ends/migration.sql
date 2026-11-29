-- A Sub Quest with a start always has an end, on the start's day in Korea (P06 ticket 86). A step of the User's own
-- kept with a start alone, as every app-made one was, ends an hour after its start, stopped at 23:55 of that day, or at
-- 24:00 for a start at 23:55 or later; one with no start keeps no end. The attending step keeps no times: they are its
-- Global Event's. The columns hold UTC, and Korea keeps +09:00 all year. No constraint is added: the app before it
-- sends a start alone, which the server fills.
UPDATE "sub_quests" AS s
SET "ends_at" = LEAST(s."starts_at" + interval '1 hour', CASE WHEN s."starts_at" < d."last_end" THEN d."last_end" ELSE d."last_end" + interval '5 minutes' END)
FROM (
  SELECT "id", date_trunc('day', "starts_at" + interval '9 hours') - interval '9 hours' + interval '23 hours 55 minutes' AS "last_end"
  FROM "sub_quests"
) AS d
WHERE d."id" = s."id" AND NOT s."attending" AND s."starts_at" IS NOT NULL AND s."ends_at" IS NULL;

UPDATE "sub_quests" SET "ends_at" = NULL WHERE NOT "attending" AND "starts_at" IS NULL AND "ends_at" IS NOT NULL;
