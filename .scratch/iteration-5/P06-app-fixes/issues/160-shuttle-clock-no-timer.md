# 160: The shuttle tile's clock starts no timer where the clock stands still

Parent: [P06 spec](../spec.md)
Status: ready-for-agent (built; waits for review)
Based on: #950 (ticket 159)

Native files: none. Migrations: none. Releases: an app OTA update only.

## What was wrong

Ticket 159's `useShuttleInService` ran a 5-second `setInterval` for as long as the map's bottom was mounted, in the mock
build too. Integration tests that call `answered()` (`jest.runAllTimersAsync()`) with the map mounted never finished:
`tutorial-guide-tile`, `tutorial-list`, `me-versions`, `timetable-import` and `timetable-import-pipeline`. Found in
review on #950.

## What changes

| | Was | Now |
| --- | --- | --- |
| The tile's clock where the app's clock moves | its own interval every 5 s | `useNow(CHECK_EVERY_MS)`, every 5 s |
| Where it stands still (mock build) | an interval that changes nothing | no timer |

## Acceptance

- [x] `shuttle-in-service.unit`: no interval starts while the clock stands still (failing before); the word follows
      the clock past 21:00 while it moves.
- [x] The integration files that hung finish.
