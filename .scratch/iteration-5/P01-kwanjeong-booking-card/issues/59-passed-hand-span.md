# 59: A meal's no-plan bar never starts before now

Parent: [P01 spec](../spec.md)
Status: ready-for-human

Follows 58 (PR 943's review, an optional point taken as this follow-up).

Native files: none. Releases: the main server only.

## What happens now

When a meal finds no plan, its band keeps the span the User set by hand (`handSpanOf`, ticket 58). That span is taken as it was set. A start set to 11:50, asked again at 13:05 (a Friend added, nothing fits), comes back as a bar 11:50–12:50: it ended a quarter of an hour ago.

## What changes

- A start set by hand that has passed counts as now, as `leaveOf` already does for a Plan's bar (ticket 57). The bar then runs from now, to the end set or the longest meal after now.
- A span whose end has passed too is no span: the band falls back to the window as before (`windowOf`).

## Acceptance

- [x] Server `meal-band-reach.unit`: "starts at now, as a passed start counts as now", failing before (11:50 for 13:05).
