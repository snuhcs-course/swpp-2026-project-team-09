# 25: A newly posted match leaves the map once opened, unless the User keeps it

Parent: [A04 spec](../spec.md)
Status: ready-for-human
Blocked by: none.

Native files: none. Releases: an app OTA update only.

## What happens now

A match of a watched interest that a kept `interest-new` Notification told as newly posted stands with the red dot and a halo until its mark is opened. After that it stays on the everyday map for good, plain.

## What changes

The user's keep rule of 2026-11-30:

- **Unopened:** a match told as newly posted stands with its red dot and halo until it is opened, as before.
- **Opened:** it stays, plain, only while the User keeps it. Keeping means a starred event, or a 파티 the User holds (GET /quests). Otherwise it leaves the map.
  - It is opened through its answer, which covers the everyday map, so it leaves while out of sight and no mark is seen to vanish.
  - The native map cannot fade a marker without a native change.
- **Unchanged:** the faded "today's events" for a User who watches nothing.

Open, waiting for the orchestrator's answer: two kinds of matches never get the red dot. Both stand plain until they end, opened or not, as before.

- matches of profile hashtags;
- watched matches with no kept Notification, such as ones posted before the watch.

The suggestion is to hold them to the same rule: they leave once opened unless kept.

## Acceptance criteria

- [x] A watched match told as new leaves the map once opened. (`interest-marks`, new; fails before.)
- [x] It stays, plain, once opened while its event is starred or the User holds its 파티. (`interest-marks`, new.)
- [x] `interest-marks.integration`'s opened case is updated by reading, not run. The integration suite is swept on 5.0/Main after this batch.
- [ ] The two plain kinds, once the orchestrator answers.

## Comments
