# 89: A received invitation opens as the 파티's scene

Parent: [P06 spec](../spec.md)
Status: in-progress
Blocked by: None.

Native files: none. Releases: an app OTA update only; the main server's invitation card already carries every step. No migration.

## What happens now

A received invitation's card draws the invitee's own way: the route from where they are, their own dot with its minutes, the way's lines ("12:15에 수업이 끝나면 바로 나서면 돼요. 걸어서 18분."), and the caption "초대장에는 내 길만 보여요…". Who comes reads as one line ("유상과 함께"). A step's place is not said, and a step with no time shows no time at all.

## What to build

The party scene, as the 파티 decisions of 2026-11-29 settle it (`.scratch/iteration-5/notes-ko/handoff/party-decisions/index.html`), opened from an invitation:

- **Map.** The 파티's steps, numbered as its list numbers them, each tagged with its time and title. No route, no own position, no other people. A step with no place is not drawn; when no step has a place, the everyday map stays, since nothing is to be fitted.
- **Time bar on top.** Read-only (no handles), from the first timed step to the last end, half an hour each side; the User's own Classes and Quests of that day as grey stretches with no words. None when no step has a time.
- **Card.** Whose invitation, with ✕; the title; who is in as read-only chips with "N / capacity명"; the steps with time, title and place, "시간 미정" / "장소 미정" where a step has none; 거절 on the left and 수락 on the right, of one width. No way lines and no caption.

## Acceptance

- [ ] The scene's places and band from a 파티's steps (`party-scene.unit`).
- [ ] Numbered places on the map, one symbol per point (`answer-marks-scene.unit`).
- [ ] The card's chips, count, steps with places and missing values, and button order (`received-invitation-card.unit`).
- [ ] The opened invitation draws the steps with no way, the bar on top, and the everyday map when no step has a place (`invitation-card.integration`, `invitation-card-answers.integration`).

## Part 2: a Quest of one's own from its map card

The map card of a Quest the User holds has "일정 보기" first among its buttons; it opens the same scene, kicker "내 파티" (or "내 퀘스트" for one taken alone), with every step, who is in, and the actions of one's own: 파티 활성화 (as the room's; none when taken alone or already on) and "관리" (one constant, `MANAGE_WORDS`), which opens the room. The scene edits nothing. Built on part 1's branch.

- [ ] "일정 보기" on a Quest's card opens its scene; other cards keep theirs (`quest-scene-lead.unit`).

## Part 3: a recruiting 파티 from the AI's list

A recruiting 파티's card in the Assistant's answer opens its scene instead of its post: the frame gives way, kept, and comes back as it was when the scene closes (✕, back, a drag down). The scene shows its steps (all those ahead from a main server with P05 ticket 98, else the next one), its Leader with how many are in, and 참여하기 (참여 신청 for an Approval Quest), which opens its post to join as the card did. Built on part 2's branch.

- [ ] A recruiting Quest's steps, from `steps` or its next one, and the check of `steps` (`api/recruiting-steps.unit`).

## Part 4: 참여하기 in place

The recruiting scene's 참여하기 joins an Open 파티 at once and 참여 신청 asks to join an Approval one, in place: the scene stays, and the button then says "참여했어요" or "신청했어요" and takes no more presses; a request that already waits says "신청했어요" from the start. Built on part 3's branch.

- [ ] The button's words and state for each case (`join-in-place.unit`).

## Left for a follow-up

- The band's red tint where a step overlaps the User's own day, and the 파티's steps inside the band.
- GET /quests holds today's Classes only, so a 파티 on another day shows that day's Quests but not its Classes.
- After 수락, the header "내 파티" and the buttons "길찾기 · 파티 열기" (today 수락 closes the card with a toast, as before).

## Comments
