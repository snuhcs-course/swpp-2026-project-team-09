# 96: Faults in the Assistant's answers about events, 파티 and interests, found before the user did

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none. Releases: the main server only; no app change.

## What happens now

A reading hunt on 2026-11-30 over events, recruiting, interests, Friends and the made 파티 found these faults:

1. "그 행사 같이 갈 파티 있어?" and "관심 파티 보여 줘" offer 파티 the User already asked to join, or for an event where they already hold a shared 파티. 참여하기 is then refused. The search leaves both out; `planQuests` with a Global Event, and the interest matches, read the recruiting list, which keeps them.
2. "내 관심사에 맞는 거 다 보여 줘" says that there are N 파티 too, counting every match. The next answer, "관심 파티 보여 줘", draws only those the User can reach (PR 835's follow-up).
3. Asked to move a made 파티 that runs at its event's own time, or has several steps, the model is told "only the time and the place are changed here, the rest in the room". The reply then answers a time question with words about the title and the capacity.
4. Friends' names reach the model without the delimiters of others' text in `planQuests` (`friends`) and `planNewQuest` (`people[].name`, `couldCome`).
5. With no event to attend tomorrow, the answer says "그날은 다녀올 만한 행사가 없어요".
6. A Friend who shares no location is drawn, and named to the model, at the place of a step of their own Quest, such as "민수 · 83동에서 7분" for his own 과외. A Quest's place is theirs and is not shared with the asker.
7. A new 파티's "could come" line names the place of a Friend's own Quest step: "지은 · 18:00 301동 일정 끝".

## What to build

1. `QuestsPlanService.listedFor` leaves out the 파티 the asker asked to join, and those of an event they hold a Shared Quest for (two or more Holders), as `recruiting-search.ts` does.
2. `showInterestMatches` plans the parties without drawing them, and counts those as `partiesNotShown`. None reachable gives no count.
3. `changeMade` tells a 파티 at its event's own time apart (a meeting before it is set with 수정 in its room) from one with several steps or none with a time (its 일정 is changed with 수정 in its room).
4. Both `planWords` wrap each Friend's name as `friend.name`.
5. The events answer names the day as the app writes it: 오늘은, 내일은, 모레는, else `11/25(수)에는`.
6. `originOf` places a person by the item before only when it is a Class, or when they are the asker (`ownQuests`, set where the asker is read: the meal and meet gatherings, events, a seat's arrival, the new 파티's asker). A Class still places a Friend, as the README describes; that is unchanged.
7. `dayWords` names the building of a Class only; a Quest step is "일정" alone, as `busyLabel` words it.

## Acceptance criteria

- [x] 1: unit test `quests-plan-joinable`.
- [x] 2: unit test `assistant-interest-matches`.
- [x] 3: unit test `made-party-step-words`.
- [x] 4: unit test `plan-words-friend-names`. The integration tests `assistant-new-quest` and `assistant-recruiting` are updated for the delimiters by reading; they were not run.
- [x] 5: unit test `event-answer`.
- [x] 6: unit test `friend-quest-origin`.
- [x] 7: unit test `new-quest-answer`.

## Left

- An event with no end leaves the Assistant 30 minutes after its start.
- A date-only event reads 00:00–23:59.
- The new 파티's "+ 같이" picker shows busy Friends as free.

## Comments

### Agent usage (2026-11-30)

- Agent time: about 1 hour 10 minutes (an estimate): one session and two reading subagents, which ran for about 6 minutes each, at the same time as the session.
- Tokens: the subagents used 340k in all (166k and 174k; the tool does not split them into input, output, cache reads and cache writes). The session's own count was not read out; an estimate is about 2.5M input, mostly cache reads, and 40k output.
