# 106: The events integration test expects the hour a start alone stays

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none. Releases: none; a test only.

## What happens now

5.0/Main's push CI (run 46330495572, at a78fb503b) fails two cases of `assistant-events.integration`. The worked example's concert (동아리 정기공연, 18:00, no end) is planned 18:00–19:00 for 60 minutes since P05 ticket 103. The test still expects 18:00–18:30 and 30, in the plans' summary and in the model's `stayMinutes`.

## What to build

The two expectations take ticket 103's hour. No code changes.

## Acceptance criteria

- [x] `assistant-events.integration` passes: 10 of 10 locally.

## Comments
