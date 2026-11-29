# 95: A Quest stays listed while its Party is on, and an end on a later day comes back to its start's day

Status: ready-for-human
Blocked by: P06 ticket 86 (PR 838), whose branch this is cut from.

Native files: none. Migrations: `20261130130000_cap_later_day_ends` (rewrites `sub_quests.ends_at` on a later day). Releases: the main server; the released app keeps working.

## What was wrong

- Since ticket 86 every step with a start ends. A 파티 at 19:00–20:00 whose Party is still on at 20:30 left `GET /quests` at 20:00: 내 파티's 활성화 중 card and its mark went, and once the Party was off it could not be switched on again (PR 838 review).
- Steps kept with an end on a later day than their start (a new 파티 that copied an exhibition's end) break the rule that the end is on the start's day, and an edit that sends that end back is refused.
- The user (2026-11-30), on both: "둘 다 권장안": a Quest whose Party is on stays listed and in its room until the Party is turned off or its last member leaves; and for the old rows the option "마이그레이션에서 그날 23:55로 당깁니다(데이터를 고침)".

## What changes

- `GET /quests` keeps a Quest past its last end while its Party is on (`listed-quest.ts`, `isListed`). Turning the Party off or the last member leaving ends the Party, and the Quest is past.
- The migration pulls an end on a later Korea day to 23:55 of the start's day (24:00 for a start at 23:55 or later). The attending step keeps no times and is not touched.

## Acceptance criteria

- [x] `listed-quest.unit` (new): a Quest past its last end is listed while its Party is on, not once it is off.
- [x] `later-day-ends-migration.integration` (new, run once): an exhibition's end comes back to 23:55, one after 23:55 to 24:00, ends on the day are kept.
- [ ] Checked on the phone after the server is released.

## Comments
