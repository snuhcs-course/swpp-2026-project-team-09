# 140: An event the User already attends never clashes with their own Quest for it

Status: ready-for-human
Blocked by: nothing.

Native files: none. Migrations: none. Releases: the main server.

## What was wrong

This is the server half of ticket 139's fault: a plan was compared with the User's day while that day held the User's own Quest for the same Global Event. Three places did this:

- The events answer listed an event the User already attends as a clash with their own attending step ("…와 겹쳐요"), and drew that step as busy on the band.
- The 파티 answer dropped a 파티 for an event the User attends alone as busy with their own Quest for it, which joining takes the place of.
- A new 파티 for an event counted each person's own Quest for it as busy.

The User's day (`UserDayService.itemsOn`) carried Sub Quest ids only, so the event could not be told apart.

## What changes

- A step's Global Event rides on the User's day: `subQuestContentsOf` → `stepItemsOn` → `DayItem.globalEventId`.
- `apartFrom(items, globalEventId)` (`free-time.ts`) is the one place that leaves an event's own steps out. The events fit (`fitEvents`, per event), the 파티 fit (`quest-fit.ts`), the band (`event-scene.ts` `bandOf`) and the new 파티 plan (`peopleOf`) all go through it.
- A real clash with a Class or with another Quest of the User's still shows.
- A new 파티's plan keeps those steps for a person who shares a 파티 for the event with others (`dayForNewParty`): that Quest is not given up (`SHARED_QUEST_HELD`), so they stay busy, and the asker gets no plan that 만들기 then refuses (PR 921's review).

## Acceptance criteria

- [x] `own-event-not-a-clash.unit` (new, red first): an attended event is no clash and draws no busy stretch for itself; the same event over a Class is still a clash with the Class; a 파티 for an event attended alone is not dropped as busy; a 파티 at the time of another Quest still is; a new 파티 keeps the event's steps for a person sharing a 파티 for it; the day carries the event; `apartFrom` leaves out only that event's steps.
- [ ] Checked on the phone after the Release.

## Comments

### Agent usage (2026-12-01)

- Agent time: about 1 hour 10 minutes over two sessions, the first build and the review's fix (an estimate).
- Tokens: not split per ticket in these sessions; the fix session's share is about 0.4M input (mostly cache reads, about 30k cache writes) and 15k output, no subagents.
