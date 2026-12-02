# 24: Beta: the timetable's import and its classes

Parent: [P08 spec](../spec.md), [Beta additions](../spec.md#beta-additions) (rows 18 and 19)
Status: needs-triage
Priority: must
Blocked by: 18 to ship

Native files: none. Releases: an over-the-air update.

## What happens now

- `이미지로 불러오기` is `useImportFromImage` (`mobile/src/features/timetable-ocr/use-import-from-image.ts`): the main
  server's AI reads the picture (`server-reading.ts`) when the User agreed, else the phone does (`read-timetable.ts`).
  It knows what it added, what it cut to 15 (`importPlan`, `MOST_IMPORTED`) and what it left out: blocks the phone
  skipped (`SkippedBlock.reason` `too-narrow` or `start-uncertain`) and those the server left out.
- Classes are added, changed and deleted through `features/timetable/use-timetable.ts` and saved on the main server;
  nothing remembers which classes the last import added.

## What to build

- **`timetable_import_requested`, `_completed` and `_failed`** (`reason` as the actions'): `read_by` `server` or
  `phone` (the path that gave the result), `duration_ms`, `classes_added`, `left_out_unsure` (an uncertain start, or
  the server unsure), `left_out_rule` (a block too narrow, or against the reading's rules) and `left_out_over_limit`
  (cut at 15). Nothing of the picture, a class's name or its room.
- **The last import's classes**: the phone keeps the ids of the classes the last import added, replaced at the next
  import.
- **`timetable_class_added`, `_changed` and `_deleted`** with `from_last_import`, from the timetable's own form and list.
- Registry and README.

## Must not break

- The import's result, its words and its choice of path; the class form.

## Acceptance criteria

- [ ] An import read by the server, by the phone, and one with each kind left out sends the right counts. (Integration
      tests with the fake reading and the fake main server.)
- [ ] A failed import sends `_failed` with its reason. (Integration.)
- [ ] Changing or deleting an imported class sends `from_last_import` true, and one added by hand false; after a new
      import the earlier one's classes are false. (Integration.)
- [ ] No property holds a name, a room or a time of a class. (Type-level test on the registry.)
- [ ] The fingerprint is unchanged.

## Comments
