# 112: A meal set by hand at both ends keeps the span as set

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none. Releases: the main server only.

## What happens now

The user's phone, 2026-11-30, Release 26.11.30-17: "오늘 저녁 뭐 먹지" gave 18:06–19:06, after his 파티 to 18:00. He dragged the start to 17:46, and that was kept. Then he dragged the end to 19:20, and the start jumped to 18:20 ("다시 돌아가네"). The app sends `{ from: '17:46', until: '19:20', byHand: true }`. P01 ticket 53 keeps an end set by hand and moves the start to an hour before it (the longest meal), so the start he set was dropped.

## What changes

- With both ends set by hand (`byHand`, `from` and `until` both given), the meal is the span as set, however long: it starts at the hand-set start (or later, when nobody can be there by then) and ends at the end set.
- With one end set by hand, P01 ticket 53's rule is unchanged.
- A meet has no longest stay and a study place its own, so only the meal changes.

## Acceptance

- [x] A lunch set 12:00–13:20 by hand into a 13:00 Class is planned 12:00–13:20, 80 minutes. Its end alone set at 13:20 still plans 12:20–13:20 (`meal-hand-span.unit`, new; the first failing before).

## Comments
