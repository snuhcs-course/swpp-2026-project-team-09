# 108: A meeting made from a Plan with no end set ends an hour after its start

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none. Releases: the main server only.

## What happens now

A meeting's Plan with no end the User set runs over its whole free stretch, until someone is next busy (`gathering.ts` `endOf`: the window's end or a leave-by). It can last hours, 14:00–22:00 for example. Making it into a Quest stored that end. Since P05 ticket 102, a step of the User's own is busy for its whole time, so such a meeting kept the rest of the day busy. Main's CI failed on it (PR 875).

## What changes

- One place makes a Plan into steps, `subQuestsOf` (`plans/plans.service.ts`), for a Quest made from a Plan, alone or shared, and for a shared one changed in place (`better-plan.service.ts`). There, a meeting with no end the User set ends an hour after its start (`defaultEndOf`, on its day, at 23:55 at the latest). It ends sooner when its free stretch does.
- A meal keeps its planned end, at most an hour. A study place keeps its stay, and a seat its booking. A meeting with an end the User set keeps that end.

## Left

- Rows already stored are not changed: only meeting Quests (`meet: true`) made from a Plan with no end set, whose step runs over an hour. Whether to shorten them is the user's word.
- The meeting answer's time card still draws the Plan's free stretch (14:00–22:00 · 함께 N분), while the Quest it makes is 14:00–15:00.

## Acceptance

- [x] A meeting at 14:00 with `until: null` is stored 14:00–15:00; a stretch under an hour, an end the User set and a meal's stay are kept (`plan-step-end.unit`, new; failing before).

## Comments
