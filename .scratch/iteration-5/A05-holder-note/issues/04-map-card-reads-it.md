# 04: The map's card of a member of the activated 파티 reads their 한마디

Parent: [A05 spec](../spec.md)
Status: ready-for-human (built; waits for review)
Owner: TaeHyun79
Blocked by: 02.

Native files: none. Database: none. Releases: an app OTA update, the same as 02's.

One pull request with 01, 02 and 03, a commit for each ticket. Nothing waits for this one.

![The mock-up: ⑦ now and ⑧ decided for a member who is no Friend, ⑨ now and ⑩ decided for a Friend, ⑪ 40 characters, ⑫ none, ⑬ an old position](../references/02-map-card.png)

## What happens now

Positions are as of `origin/5.0/Main` e59844765.

- A press on a face on the map opens the card of that User (`mobile/src/screens/main/card.tsx:233`): the head with the face and the name, the lines, the buttons. A member of the User's Party who is no Friend has the lines "활성 파티 멤버 · 위치 공유 중" or "마지막 위치 3분 전" and "파티 열기" (`partyMemberCards`, `mobile/src/features/map/adapter.ts:346`). A Friend has their profile, whether or not they are in the Party (`friendCards`, `:313`).
- The same card opens from the list of Friends, the friend panel, a member's row in the room (`/main?person=<userId>`) and a face in the answer frame, for a Friend whom the map does not show too (`friendProfileCard`, `mobile/src/features/friends/profile.ts:99`). A card of a person carries the User's id in its `mark`.
- "어디까지 보이나" draws the head alone (`seen-card.tsx:36`), and the User's own dot opens another card, "지금 친구에게 보이는 나" (`my-card.tsx:77`).
- `useMapCards` (`mobile/src/features/map/use-map-cards.ts:94`) reads the list of Quests and the User's Party, whose `quest` names the Quest it is tied to, or null. After 01 the list's members carry `holderNote`. `quests-changed` fetches the list again (`mobile/src/live/live-updates.tsx:54`).
- On a screen of 390 by 844 the card of a member who is no Friend is 156 high and a Friend's 308, with every line of the main server's card (the mock-up's measure, from the code's sizes).

## What to build

- **Whose.** The card of a person shows the 한마디 of that User among the members of the Quest the User's Party is tied to. A Friend who holds that Quest counts whether or not they joined the Party. Without a Party, with a Party tied to no Quest, for a Friend who does not hold the Quest, and for a member without a 한마디 or without the field, the card is as it is today.
- **Where.** Between the head and the lines: 02's bubble of another member and its time, from the words' start (52 from the card's inner left: the face's 40 and its gap of 12) and with the card's gap of 10. The words wrap and are never cut.
- **Read only.** No pill, no pencil and no form, and the bubble is no button.
- **Live.** A new, changed or cleared 한마디 shows on the open card as the list of Quests is fetched again, and the time is worded anew each minute.
- It is drawn in the one card, so each of the places above shows it. No request is added.
- **The app's README**: `Cards` of the map.

## Must not break

- The cards of places, 파티, 행사, 식당, 공부공간 and the shuttle, and of an invitation.
- "어디까지 보이나", and "지금 친구에게 보이는 나", which show no 한마디.
- The card's height as told to the map (`onHeight`): the toast stands above it, and the lists and the map's credit give way to it.
- A Friend's fact lines from the main server's card and the buttons, "만나고 싶다" among them.
- The crash reports and the usage records: no event and no breadcrumb carries the words.
- Tests: `main-card`, `friend-profile`, `friend-card-*`, `friend-panel-card`, `friend-seen-card*`, `answer-friend-profile`, `my-own-dot-card` (`.integration`), `map-adapter-people` and `features/friend-profile` (`.unit`).

## Acceptance criteria

- [x] With the 파티 activated, the card of a member who is no Friend and the card of a Friend who holds its Quest read their 한마디 with its time under the head. (App integration test, which fails before the change.)
- [x] The card of a Friend who does not hold the Quest, of a member without a 한마디, and any person's card without a Party show none, also when the two share another 파티 that has one. (Same.)
- [x] A `quests-changed` shows a changed 한마디 on the open card and takes a cleared one off it, and the time goes from "방금" to "1분 전" on a card left open. (Same.)
- [x] The card opened from the room's row and from the list of Friends reads it too, and "지금 친구에게 보이는 나" does not. (Same.)
- [x] A reply without `holderNote` opens the card as before. (Same.)
- [x] The map on the emulator looks as ⑧, ⑩ and ⑪ of the mock-up, and the pull request carries before and after pictures. No native file changes; lint, format and types pass.

## Comments

Built on 2026-11-29 in a918c9cdb. The card reads the list of Quests and the User's Party with `enabled: false`, since a plain query asks again each time a card opens and the ticket adds no request. After the review (ef4dadaaa) a card that changes to another person words the time anew.

### Agent usage (2026-11-29)

- Agent time: about 27 minutes in one subagent, an estimate.
- Tokens (Opus 5.5): input 64 and output 36,000; of the input, cache reads 5,900,000 and cache writes 200,000.

### Agent usage (2026-11-29, shared by 01 to 04)

- Agent time: about 110 minutes, an estimate: the main session about 95 (the orchestration, the emulator check with its pictures, the fixes after the review, the merge and the pull request) and two review subagents about 16. The waits for the builds and the test runs are partly in it.
- Tokens (Opus 5.5): the main session input 250 and output 100,000, cache reads 32,000,000 and cache writes 450,000; the two reviews input 70 and output 55,000, cache reads 5,000,000 and cache writes 950,000. Rounded, with the pull request's opening counted ahead.
