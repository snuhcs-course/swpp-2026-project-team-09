# 180: One Quest screen: the form, the room and the 모집글 share one 일정 list, a Quest is on one day

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built on `5.0/P06-180-quest-screen`; waits for the user's phone check, no PR yet)
Blocked by: None.

Native files: none. Releases: an app OTA update only. No main server change, no migration.

## What happens now

On 2026-12-02 the user approved the 14 now→after pairs of the Quest screen page (artifact Q1rXpm6DV5MW5dciKRYqWh, source
`.scratch/iteration-5/notes-ko/handoff/quest-screen/index.html`): "build it now as drawn, small changes come later on
the phone". Decided: the core word stays 퀘스트; heads say 퀘스트, 퀘스트 만들기, 퀘스트 수정; submit labels 파티 모집하기 (공개),
파티 만들기 (비공개 with friends), 퀘스트 만들기 (alone), 수정 완료 (editing); 관련 행사 and 날짜 are rows outside the 일정, one
event and one day per Quest; a 일정 is a time and a place; 관심 없음 is removed; the leader's end row says 퀘스트 없애기 with
"퀘스트를 없앨까요?"; a member's 파티 나가기 is unchanged; the leader's own post loses its footer.

Three proposals the user has not answered are built in their own commits: 5 (추천 이유 → one overlap line), 11 (내 파티
without the Quests taken alone), 12 (찾기 with the User's own recruiting 파티, tagged 내 파티).

## What changes

- `mobile/src/screens/room/plan-steps.tsx`, `plan-step-row.tsx`, `features/quests/plan-days.ts`: the one 일정 list of the
  room, the form and the 모집글; the row is one part (`StepRow`) so its look can be swapped alone.
- `screens/party/form/`: `plan-box.tsx` (관련 행사, 날짜 rows), `form-steps.tsx` (the list in the form), `form-words.ts`
  (heads and buttons); `screens/day-sheet.tsx`; `features/party/quest-day.ts` (an event's day, moving to another day).
- Room: head without the 다음 and event lines, 파티 설정 under the 일정, 퀘스트 없애기 (`room-words.ts`).
- 모집글: the 일정 list and the members box, no 관심 없음 (the phone's hidden list is gone), the leader's post opens the room.
- AI answer: 퀘스트에 넣기, 퀘스트 보기, 잡힌 퀘스트 (meals keep 점심/저녁). 오늘: 오늘 퀘스트, 지난 퀘스트 N개.

## Tests red on 5.0/Main too

These fail the same way on a clean checkout of `origin/5.0/Main` 00c800090, so they are not this ticket's. They are for
whoever takes them on:

- `mobile/__tests__/answer-here-alone.integration.test.tsx`: what "퀘스트에 넣기" leaves as it was › keeps the Plan on a
  failure and says so
- `mobile/__tests__/answer-quest-already-set.integration.test.tsx`: the row above the input beside a lunch the User
  holds › puts 그대로 두기 at the left of 바꾸기 on one row, in two equal cells
- `mobile/__tests__/events-recruiting.integration.test.tsx`: the sheet of the Quests gathering for an event › starts the
  first row right at the head's rule, as the rows follow each other
- `mobile/__tests__/features/screen-data.integration.test.tsx`: the cards of the map › has a card for the Global Event,
  the Party, the Shared Quest, each Friend on the map and the other member of the Party, in that order
- `mobile/__tests__/main-lists.integration.test.tsx`: a press on a Friend's row before the map's cards came › opens
  nothing when the card was closed or another was asked for before the cards came
- `mobile/__tests__/answer-made-quest-card.integration.test.tsx`: the map under a made Quest's card › moves no camera on
  a signal and a read of the Quests, and changes 민수's chip
- `mobile/__tests__/answer-frame.integration.test.tsx`: what gives way to the frame › opens no card on a press on a
  marker
- `mobile/__tests__/answer-conversation-kept.integration.test.tsx`: the map while the frame is hidden › draws the answer
  and fits the camera to it again once the chip "이어서" shows the frame
- `mobile/__tests__/quests-screen.integration.test.tsx`: a press of a row of the Quest list on the whole screen › closes
  it and opens the Quest's scene on the map for any other row

## Comments

### Agent usage (2026-12-02)

- Agent time: about 6 hours over this session, from 00:20 to about 07:00 with the app's crash at about 03:40. Much of it went to test runs under a load of 15–35 on the shared Mac. It is an estimate.
- Tokens: the session's own totals are not readable from here, so they are not given. Of the four sweep subagents, two reported before the crash: about 145,000 and 213,000 tokens in all, without a split of input and output or of cache reads and writes. The other two stopped with the crash and left no count.
