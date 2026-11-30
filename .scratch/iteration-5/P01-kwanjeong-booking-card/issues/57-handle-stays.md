# 57: The time card's bar is the time I keep free, and a handle stays where it is dropped

Parent: [P01 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none. Releases: the main server first, then an app OTA update.

## What happens now

The user's check, 2026-12-01 (picture 286): he dropped the start of a lunch at 13:30, inside his 83동 Class. The bar came back at 13:40 with no word. The main server read the drop as "he leaves the Class at 13:30 and walks 10 minutes", and drew the bar from the meal's start, the arrival. Dragging the end could also move the start, to the end less an hour (`keptEndStart`).

## What changes

Decided by the user ("1 가"), for meal, meet and study:

- The bar's span is the time the User keeps free. `band.startAt` is when they leave: the start set by hand, else a walk before arriving. The new `band.arriveAt` is when they reach the place, which the map label says. The headline keeps the stay's own length ("식사 60분").
- A start set by hand is when the asker leaves. It holds the asker as their "not before" and no longer narrows the meal's or the meet's window, so in free time the meal starts a walk after it. A start said in words still starts the meal.
- A handle moves only itself:
  - a drop sends the other end where the bar shows it;
  - an end set alone keeps the start where it is with no hand, with no longest meal.
- While dragging, a handle stops 15 minutes after the arrival, not after the leave.
- Notes, from the new `band.sides`:
  - "13:30 83동 수업에서 나옴 · 걷기 10분" for a start inside an item;
  - "14:50 301동 수업에 20분 늦음" for an end past the next item;
  - without an overlap, as before.
- "…에야 도착해요" is said only past the walk from a start set by hand.

## Acceptance

- [x] Server `time-card-kept-span.unit`, failing before.
- [x] App `time-card-kept-span.unit`, failing before.
- [x] `people-picking.unit`: the "+ 같이" preview's length, failing before.

## Comments

### Agent usage (2026-12-01)

One Claude Code session (Opus 5.5, no subagents) built P01-56, P01-57 and P01-58 together, from 2026-12-01 04:05 to 06:35 KST, about 2.5 hours of agent time. The share below is an estimate by the work each took.

- Agent time: about 1 hour 30 minutes (estimate).
- Tokens (this ticket's estimated share of the session's): input 300 uncached, with 48.5M cache reads and 278k cache writes; output 130k.
- The whole session: input 512 uncached, 80,777,365 cache reads, 463,384 cache writes; output 216,510.
