# 200: The 파티 board drops a post once its timed steps have passed, and an untimed post 7 days after it was made

Status: ready-for-human
Blocked by: nothing.

Native files: none. Migrations: none. Releases: the main server; the released app keeps working.

## What was wrong

- Seen on the phone on 2026-12-03: posts whose date has passed still show on the 파티 board.
- The board listed a recruiting Quest while any of its Sub Quests had not passed, where a step had passed only when cancelled or when its end was reached (`passed` in `quests/dto/quest.dto.ts`). A step with no time never passes, and neither does a step with a start and no end, so a post with one of them beside a step long over stayed on the board for good. A post for a Global Event with a start and no end (a day read without a time is stored at 00:00 with no end) stayed for good too.

## The rule

The board lists a recruiting Quest while a timed Sub Quest has not passed. With no timed Sub Quest, it lists the Quest for 7 days after it was made. One function, `onBoard` in `quests/on-board.ts`, holds the rule, and `toRecruitingQuestDto` applies it.

A step is timed when it has a start or an end. The attending step takes its start, end and cancellation from its Global Event as it is now.

| Case | When it has passed / what the board does |
| --- | --- |
| Timed step with an end | Passed at its end (at the end itself, not a moment later). |
| Step with a start and no end | Passed at 24:00 of its start's day in Korea. This is how an event with no end is over (`overAt` in `assistant/events/event-times.ts`) and how the recruiting search ends one (`eventLastsUntil`). A step's own `ended`, which the room and the Holder's list read, is not changed: it still never ends by time. |
| Cancelled step (the attending step of a cancelled event) | Passed. |
| Only timed step passed, an untimed one remains | Leaves the board. |
| A timed step not passed, an untimed one beside it | Stays, and its steps show both. |
| Only untimed steps, made 6 days ago | Stays. |
| Only untimed steps, made 8 days ago | Leaves. It leaves exactly 7 × 24 hours after it was made. |
| No Sub Quest at all | Leaves, as before. |
| Day boundaries | The end of a start's day is read in Korea: a step at 08:00 on 12-03 (23:00 on 12-02 in UTC) stays until 12-04 00:00 in Korea. |
| A Holder marked the Quest done | Does not count. Since PR 995 a done mark is each Holder's own. |

## Who reads it

Follows the board (through `toRecruitingQuestDto`):

- `GET /quests/recruiting`: the board, and the event's recruiting list with `globalEventId`. The app counts that list for an event's "모집 중인 파티 N" and the 파티 모집 중 filter, so the count agrees with the board.
- `RecruitingService.listedAmong`: the AI's `showQuests`, `planQuests` (`quests-plan.service.ts`) and the interest matches (`interests.service.ts`).
- `RecruitingService.search` and `searchCounts`: the AI's `searchRecruitingQuests`. Its SQL picks and ranks the candidates uncut, `listedAmong` leaves out those the board does not list, and only then is the list cut to the candidates given. The counts are of the Quests left, so a post the board leaves out takes no candidate's place and is not counted.
- `RecruitingService.enterable`: the free-time candidates the AI offers.
- The interest-new notice (`topics-step.service.ts`). Its query's `subQuestsAheadWhere` only narrows what is loaded, and `toRecruitingQuestDto` decides.

Keep their own rule ("a Sub Quest ahead", `passed` / `subQuestsAheadWhere`):

- Joining, asking to join and every way into a Quest (`RecruitingService.enter`, `parties.service.ts`).
- Invitations, their card and the invitee's next step (`invitations.service.ts`, `invitation-card.service.ts`, `waiting.dto.ts`), and join requests (`join-requests.service.ts`).
- The room, the Quest itself and the list of the Quests a User holds.

## Open

- The 7 days count from when the Quest was made. A Closed untimed Quest made more than 7 days ago and then made Open or Approval never reaches the board. Nothing records when a Quest became recruiting, so counting from that needs a new column (an additive migration); it waits for a decision.

## Acceptance criteria

- [x] `board-passed-posts.unit` (new): every row of the table. Seven of its eleven cases failed before the change.
- [x] `recruiting-quests.integration`: the board leaves out a Quest whose timed step passed while an untimed one remains, and keeps one made 6 days ago and leaves out one made 8 days ago. Both failed before the change. "Shows the first Sub Quest ahead" now adds a timed step ahead, since an untimed one beside a passed step leaves the board.
- [x] `assistant-search-window.integration`: a Quest with no start, found with the clock in 2093, is made the day before so that the board's 7 days hold.
- [x] `recruiting-search-board.integration` (new): the AI's search leaves out a post the board leaves out before it cuts its list, and does not count it. It failed before the change (the stale post took the only row).
- [x] Swept: the server tests that read the board, the AI's search, the interest notices and the eval worlds. None other relies on an untimed post older than 7 days or a start with no end on a past day.
- [ ] Checked on the phone after the server is released.

## Comments

### Agent usage (2026-12-03)

- Agent time: about 15 minutes in one session (an estimate).
- Tokens (to the PR's opening): input 0.1 k plus 7.8 M cache reads and 0.14 M cache writes; output 36 k. No subagents.
- Review round (the AI's search, the 7 days' start): about 15 minutes more (an estimate); about 3 M cache reads, 0.1 M cache writes and 15 k output (an estimate). No subagents.
