# 105: "갈 파티 있어?" lists every 파티 to join; one the User is busy at is a clash; the flag says time and place

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none. Releases: the main server only; no app change.

## What happens now

On 2026-11-30 at 09:15 the user asked his phone "…갈 파티가 있어?". The answer:

1. **Offered one 파티**, though the 찾기 tab lists three (today 17:00, and two tomorrow). The server's fit has no cap and plans any day. The rule for 파티 with no condition named "파티 찾기" only, so the model read "갈 파티 있어?" as today's and passed only today's two.
2. **Said "13:00 파티는 13:53에야 도착해요"**, four minutes away at 09:15. That 파티 is not his own; the list and the search leave out any Quest he holds. He is busy at 13:00 with his own 파티, so `fitQuests` found no free stretch at its start and took the next one, from the end of his own item. It added the walk and reported that as a late arrival.
3. **Showed the title twice** on the pick's mark: line one is the title, from the pick's tag, and line two was the flag's text, "17:00 [Alpha] 수업 전에 잠깐 커피 마실 …", the title again. This happened for events, 파티 to join and new 파티 alike (`event-scene.ts` `flagText`).

## What to build

1. The one rule for 파티 with no condition (`FRAME_SEARCH_RULES`) names "갈 파티 있어?" and "같이 갈 파티 있어?" as such, searches with no window and no words, never narrowed to today, and plans the few (at most 3) that meet soonest, of any day, with its line inviting the User to narrow down (PR 872's review: no second rule).
2. A new drop reason, `busy`, with the item: a 파티 whose start lies in one of the asker's items reads "13:00 파티 · 13:00 일정과 겹쳐요". A 파티 the asker is free at but reaches late stays "N시에야 도착해요".
3. The flag says the time and the place, "17:00 · 해동첨단공학관"; a day with no time of day says the place alone.

## Acceptance criteria

- [x] 1: unit test `recruiting-no-day-rule`.
- [x] 2: unit test `recruiting-busy-at-start`, with a 파티 of a day-only event after an item over midnight, which is no clash; `recruiting-fit`'s "while the asker is in a Class" case now expects the clash.
- [x] 3: unit test `flag-time-and-place`; the flags in `event-answer` and `recruiting-answer` updated.

## Comments
