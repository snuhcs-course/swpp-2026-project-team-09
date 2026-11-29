# 97: Faults in the Assistant's answers about the User's own day

Status: ready-for-human
Blocked by: nothing.

Native files: none. Releases: the main server and the app's JavaScript (EAS Update).

Found by reading the meal, free time, study, library and multi-request paths before the user met them on his phone. PR 850.

## Fixed

- getMyDay, findFreeTimeEvents' gaps and needs, and findLibraryFreeSlots gave a day item's name with no kind, so the model could call a Quest a 수업. Each now carries `kind` (`class` / `quest`).
- At 23:30, "새벽 1시까지 공부할 곳" read 01:00 as that morning's and answered "다음 일정 전까지 머물 시간이 없어요". A small-hours end (before 06:00) at or before a start at 06:00 or later now goes into the window as hours past 24 ("25:00"), also at 17:00 for a step after dinner; an end that has passed still leaves no time.
- The study sentence (`why`, also the wordless reply) said "가장 가까운" when no walk was known.
- The steps bar named an event or a 파티 by its post title's last word, and showed only the first step's day.
- A one-place study answer said "시간이 맞는 곳은 …뿐이에요" when the others had been left out as open only to other departments.

## Left

These are listed in the study and meal backlogs (`notes-ko/handoff/*-answer-backlog.ko.md`, 11/30 section). The main ones:

- A meal before a seat the User timed is not bounded by it (`steps/step-ahead.ts` boundAfter). This needs an integration run.
- A 파티 right after a seat counts as reachable with no walk (`steps/all-steps.ts` reachOf).
- A Quest over 3 h is busy for only 30 minutes, and one that started the day before is missing from today. This is for the user to decide.
- The seat note "지금부터" for a seat that starts later is fixed in PR 848.

## Comments

### Agent usage (2026-11-30)

- Agent time: about 2 h 10 min in one session, including three read-only subagents that ran in parallel for about 5–7 min each. This is an estimate.
- Tokens: the subagents used about 498k tokens together (162k, 152k and 184k), as their reports gave them, with no split by input and output. This session's own count isn't available to it: estimate it from the session log, roughly 2–3M input (mostly cache reads, a few hundred thousand cache writes) and about 60k output.
