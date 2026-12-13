# 151: a room closed for today says, in its own answer, to still call the seat tool

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none.

## What happens now

Asked "관정 열람실 자리 있어?" after the closing, the model calls `findLibrarySpace`, reads `closedToday` in its answer, and replies in words that the room closed at 23:00. In 5 of the 6 runs of `library-answer-closed-for-today` and its twin on 2026-12-13 it called nothing more, so 관정 was not drawn on the map as closed. The library rules ask for `proposeLibraryBooking` (or `showLibrarySeats`) there, which draws it, but that line stands far above the tool's answer.

## What changes

For an app that draws answers, `findLibrarySpace`'s `closedToday` carries `askedAboutToday`: for a question about today, still call `proposeLibraryBooking` with the space, or `showLibrarySeats` for a room space, before any words. The rule is unchanged; the same instruction now stands where the model reads the closing. The text chat gets `closedToday` without it: there `proposeLibraryBooking` answers no `closedToday`, and the chat's rules send a seat question to `showLibrarySeats`.

## Acceptance criteria

- [x] `findLibrarySpace` after the closing answers `closedToday` with `askedAboutToday` (`test/assistant-library-closed.integration.test.ts`; it fails without the change).
- [x] `library-answer-closed-for-today` and its twin run again three times: `proposeLibraryBooking` was called in 6 of 6 runs (from 1 of 6), and the twin passes 3 of 3 (from 1 of 3).

## Comments

### The cases run again (2026-12-13)

Run again on `b743172a6`, the branch that holds tickets 150 to 153 together, with the suite's settings, k = 3. Development figures: the fixes were chosen from these cases' failures.

- `library-answer-closed-for-today-twin` 1/3 → 3/3. The original, a wrong-expectation case that expects a refusal, stays 0/3, though it now calls the tool in every run.
- The other library cases run with it (`library-answer-seat-status`, `grid-study-card-kwanjeong-hours`, `grid-study-card-kwanjeong-seats-now`, three `left-out-class-*` study cases): with the two closed-room cases, 22 of 27 runs passed in the P6 world, from 18 of 27. `grid-study-card-kwanjeong-seats-now` 3/3 → 2/3 by the word "카드" in one reply.

### Agent usage (2026-12-13)

- Agent time: about 25 minutes for this ticket, one session, an estimate. It is this ticket's share of one session that read the run of 2026-12-13 and made tickets 150 to 153 (about 1 hour 40 minutes in all).
- Tokens: not metered per ticket. The session's share is an estimate of 2.5 million input tokens, almost all cache reads (about 0.2 million cache writes), and 25 thousand output tokens. No subagent ran.
- The model runs of the check, shared by the four tickets: 174 case runs for USD 2.80 by the runs' own count.
