# 19: Beta: a 파티's members on creation and on each join, and `party_closed`

Parent: [P08 spec](../spec.md), [Beta additions](../spec.md#beta-additions) (rows 1 to 3)
Status: needs-triage
Priority: must
Blocked by: 18 to ship

Native files: none. Releases: a main server Release, with one migration.

## What happens now

- `party_creation_completed` is sent by `partyMade` (`main-server/src/usage/usage.service.ts`) from
  `QuestsService.make` and `attend` (`src/quests/quests.service.ts`), `PlansService.make` and `makeNewQuest`
  (`src/plans/plans.service.ts`) and a Quest taken alone that an invitation gathers (`InvitationsService`), with
  `visibility` only.
- `party_join_completed` is sent from `RecruitingService.join`, `InvitationsService.accept` and
  `JoinRequestsService.accept`, with `how` only.
- An invitation goes only to the Leader's Friend (`InvitationsService.create`, `FRIEND_NOT_FOUND`). The 파티 form
  invites nobody when it makes the Quest; a Plan invites its Friends in the same transaction (`PlansService.invite`).
- `QuestHolder` keeps `joinedAt` but not how the Holder entered. A Quest is deleted only by `LeaderService.end` or when
  `QuestsService.removeHolder` removes its last Holder; a Quest marked done (`QuestDoneService.mark`) or past its last
  step stays.
- A friendship is a `Friendship` row with `acceptedAt` set; one without it is a request waiting.
- `UsageMessage.properties` is `Record<string, string>`.

## What to build

- **Properties of every type the registry allows**: strings, numbers and booleans, each event's still typed in
  `usage-events.ts`.
- **`party_creation_completed`** gains `invited_count` (the Friends the same request invited) and `global_event`
  (yes/no).
- **`party_join_completed`** gains, read after the commit, `friends_in_party` and `strangers_in_party` (the other
  Holders who were and were not the joiner's Friends at the join) and `leader_was_friend`.
- **A column `QuestHolder.joined_by`** (`created`, `directly`, `request`, `invitation`, null for rows before it), written
  by the Quest's creation and the three ways in.
- **`party_closed`**, once per 파티 (a Quest counted as a 파티 made: not taken alone, not a Class or Tutorial Quest, not a
  Booking Party), sent for each Holder who chose usage data, with `members`, `pairs_not_friends`, `visibility`,
  `joined_directly`, `joined_by_request`, `joined_by_invitation` and `ended` (`step_ended`, `marked_done`, `deleted`), at
  the first of:
  - its last step's end passes: a check each minute (`@Cron`, as `GlobalSettingsService`'s), which claims each Quest
    with one `updateMany` on a new column `Quest.closed_sent_at` so that one pod sends it;
  - the Leader marks it done;
  - it is deleted: the Holders are read in the deleting transaction, before the rows go.
- The README's "Usage data" lists the new properties and event.

## Must not break

- Every route's answer and timing; no event inside a transaction; the consent read for each event.
- The demo seed, Booking Parties and Quests taken alone, which send nothing new.
- `LeaderService.end` and `removeHolder`'s announcements.

## Acceptance criteria

- [ ] A 파티 made by a Plan with two Friends sends `invited_count` 2; by the form, 0; for a Global Event,
      `global_event` true. (Integration tests through the started server.)
- [ ] A join by a Friend of the Leader into a 파티 with one other Holder who is not their Friend sends
      `friends_in_party` 1, `strangers_in_party` 1, `leader_was_friend` true, for each of the three ways. (Integration.)
- [ ] `party_closed` is sent once when the last step's end passes, and not again when it is later marked done or
      deleted; once when marked done first; once when deleted first; with two pods' checks racing, once. (Integration,
      with the clock moved.)
- [ ] Its counts are right for a 파티 of four with one pair not Friends, entered one way each. (Integration.)
- [ ] A Quest taken alone, a Class Quest and a Booking Party send no `party_closed`. (Integration.)
- [ ] No property holds an id, a name or a title. (Unit test on the registry's types.)
- [ ] Lint, format, types and the migration's check pass.

## Comments
