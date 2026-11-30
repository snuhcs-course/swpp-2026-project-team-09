# 25: A watched match leaves the map once opened, unless the User keeps it

Parent: [A04 spec](../spec.md)
Status: ready-for-human
Blocked by: none.

Native files: none. Releases: an app OTA update only.

## What happens now

A match of a watched interest that a kept `interest-new` Notification told as newly posted stands with the red dot and a halo until its mark is opened. After that it stays on the everyday map for good, plain.

## What changes

The user's keep rule of 2026-11-30:

- **Unopened:** a match of a watched interest stands until it ends. One told as newly posted carries the red dot and halo.
- **Opened:** a watched match stays, plain, only while the User keeps it. Keeping means a starred event, or a 파티 the User holds (GET /quests). Otherwise it leaves the map.
  - This holds whether or not a Notification told it as new.
  - What the phone opened alone decides it, so deleting the Notification does not bring it back.
  - It is opened through its answer, which covers the everyday map, so it leaves while out of sight. The native map cannot fade a marker without a native change.
- **Hashtag matches:** a match of a profile hashtag stands, plain, until it ends, opened or not.
- **At the start:** the marks wait for the opened items, the Notifications and the Quests the User holds, so no mark is drawn that then leaves.
- **Unchanged:** the faded "today's events" for a User who watches nothing.

## Acceptance criteria

- [x] A watched match leaves the map once opened, also when its Notification is deleted. (`interest-marks`, new; fails before.)
- [x] It stays, plain, once opened while its event is starred or the User holds its 파티. (`interest-marks`, new.)
- [x] `interest-marks.integration`'s opened case is updated by reading, not run. The integration suite is swept on 5.0/Main after this batch.
- [x] The marks wait for the opened items, the Notifications and the held Quests. (`interest-marks-pending`, new; fails before.)

## Comments
