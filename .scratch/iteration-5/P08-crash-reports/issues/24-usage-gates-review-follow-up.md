# 24: Usage data: what pull request 1049's review left for a follow-up

Parent: [P08 spec](../spec.md), [Correlation and run records](../spec.md#correlation-and-run-records)
Status: ready-for-human
Priority: should, early in the beta test: until it is released, `viewer` and `what: own` are sent with no sentence of
the privacy policy that names them.
Blocked by: None. Ticket 22 (pull request 1049) is merged.

Native files: none, and the fingerprint stays. No new dependency. No database migration. The app's part goes out over
the air; the main server's part is comments only.

## What happens now

Pull request 1049 turned the gates on. Its review left five points, each answered with this follow-up:

1. The `tabs` gate releases `viewer` on `party_post_viewed` (what the viewer is to the 파티) and the word `own` of
   `what` on `event_party_pressed` (the User already holds a 파티 of the event). Paragraph 9 of the policy names
   같이 갈 사람 찾기 pressed and a 모집글 opened, and neither of these. The gates' own rule is that a gate is on only
   once a sentence names every value it releases.
2. Two comments in `main-server/src/usage/usage-events.ts` say a removal is the removed member's event. It is the
   Leader's.
3. The dictionary's Gates table names `tool_names` and `provider`, where the events carry `tools` and `via`, and lists
   two of the five properties behind `runSteps`.
4. Five places say a User whose consent is version 2 is sent what was sent before the gates. `CONSENT_VERSION` is 3:
   such a User is sent nothing for, by either side, until the account agrees again.
5. The mark of a Quest being made (`whileMaking`) is one count for the whole app. While the party form fills in a 파티
   made from a 행사, every request carries `X-Usage-Part: making` and every `quest_change_*` is dropped, those of
   other Quests too.

## What to build

1. **A gate `partyStanding`, off**, on the app's side, split from `tabs` as `answerDetail` was from `answerTopic`.
   While it is off, `party_post_viewed` has no `viewer`, and an `event_party_pressed` whose `what` would be `own` is
   not sent at all, as a change of `member_removed` is not behind `questMembers`: leaving `what` out, or sending
   `make` in its place, would still tell the press apart or count a press that was not made. The dictionary's Gates
   table gets the row with the sentence the gate waits for, and the two events' tables name it.
2. **The two comments** say a removal is the Leader's event.
3. **The Gates table** names `tools`, `model` and `via`, and all five of `runSteps`.
4. **The five places** say what holds while `CONSENT_VERSION` is 3.
5. **The mark is of one Quest.** `whileMaking(questId, run)` marks that Quest; `trackQuestChange` is told the Quest it
   changes and drops only a change to a Quest being made; a request carries `X-Usage-Part: making` only when its path
   is that Quest's (`/quests/:id…`).

## Acceptance

- [x] With `tabs` on and `partyStanding` off, `party_post_viewed` carries no `viewer` and a press that opens the User's
      own 파티 sends nothing; with both on, both are sent; with `partyStanding` on alone, nothing is.
- [x] The dictionary's Gates table and the code agree on `partyStanding`, checked by the dictionary's test.
- [x] While one Quest is being made, a change to another Quest sends its `quest_change_*` and its request carries its
      flow and no mark; a request about no Quest carries no mark.
- [x] Two makings of one Quest that overlap keep the mark until the later one ends.

## Comments

### Progress (2026-12-06)

- **`partyStanding`.** `POLICY` in `mobile/src/telemetry/policy.ts`; `noteEventParty` and `notePostViewed` in
  `noted.ts`; `viewer` may be left out in the registry (`feature-events.ts`).
- **The mark.** `whileMaking` and `makingNow` in `flows.ts` keep a count for each Quest's id; `makingMark(path)` in
  `more-actions.ts` reads the Quest from the request's path; `questChange` and `trackQuestChange` take the Quest's id,
  which every caller in `src/api/client.ts` already has.
- **Not run on this machine:** the integration level and the main server's tests. The main server's change is comments
  only.

### Agent usage (2026-12-06)

An estimate, from one agent session in its own worktree with no subagents, made as the session ended:

- Agent time: about 45 minutes of work, not counting waits for a person (there were none).
- Tokens: about 40 thousand of output; about 0.2 million of input written to the cache and about 4 million read from
  it, as each turn reads the conversation again; uncached input under 1,000.
