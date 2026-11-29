-- A step's end is on its start's day in Korea (P06 tickets 86 and 93). A step kept with an end on a later day, such
-- as one a new 파티 copied from an exhibition's end, ends at 23:55 of its start's day, or at 24:00 for a start at 23:55
-- or later, which the server's writes refuse no edit of. The attending step keeps no times. The columns hold UTC, and
-- Korea keeps +09:00 all year.
UPDATE "sub_quests" AS s
SET "ends_at" = CASE WHEN s."starts_at" < d."last_end" THEN d."last_end" ELSE d."last_end" + interval '5 minutes' END
FROM (
  SELECT "id", date_trunc('day', "starts_at" + interval '9 hours') - interval '9 hours' + interval '23 hours 55 minutes' AS "last_end"
  FROM "sub_quests"
) AS d
WHERE d."id" = s."id" AND NOT s."attending" AND s."starts_at" IS NOT NULL
  AND s."ends_at" > d."last_end" + interval '5 minutes';
