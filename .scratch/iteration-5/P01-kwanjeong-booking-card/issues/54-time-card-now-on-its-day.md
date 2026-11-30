# 54: The time card draws now only on its own day

Parent: [P01 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none. Releases: an app OTA update.

## What happens now

The user's check, 2026-11-30 (pictures 227 and 228): he asked "내일 저녁 배드민턴 파티 있어?". Tomorrow's 18:00 파티 was drawn over the axis 17:00–19:30, with a blue now line at 17:00. `NowMark` placed now by `shareOf`, which holds a time inside the range, so a now before the axis was drawn at its left end.

## What changes

Now is drawn only when it lies on the axis.

## Acceptance

- [x] `time-band-now.unit`, failing before.

## Comments
