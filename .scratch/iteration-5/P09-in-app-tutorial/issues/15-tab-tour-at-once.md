# 15: A tab's own tour starts as soon as its first thing is on screen

Parent: [P09 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none.

## What happens now

A tab's own tour waits 300 ms after its tab came to the front, then starts once the thing of its first step is on screen, and at 1.2 s at the latest. On the phone the guide comes a moment after the tab, also on the tabs whose first thing (파티's tabs, 행사's filters) is there at once.

## What changes

The 300 ms wait is gone: the tour starts as soon as the thing of its first step is on screen. The 1.2 s limit, the one visit for each stay and the steps left for a later visit are unchanged (`mobile/src/features/tour/use-tab-tours.tsx`).

## Acceptance criteria

- [x] On 파티, the tour is on screen 50 ms after the tab came to the front (`__tests__/tab-tours.integration.test.tsx`; it fails on the old code).
- [ ] Seen on a phone after the update.

## Comments
