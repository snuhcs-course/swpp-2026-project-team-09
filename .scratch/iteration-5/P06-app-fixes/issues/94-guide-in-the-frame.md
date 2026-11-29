# P06-94: the 새내기 가이드 in the answer frame, found again, asked by the Assistant and put into 퀘스트

Status: ready-for-agent

## What to build

Four decisions on the 새내기 가이드 (2026-11-30), built on P06-91 (#842):

1. **Where it sits.** The guide uses the answer frame's two cards, with the map between them. The top card folds to one line by its grip: on the list it holds the title and the category tabs, and on a quest the title and its steps 1·2·3. The bottom card is the frame's own card, lowered or raised the same way an answer's is. It uses the frame's parts and gestures rather than copies of them.
2. **The way back.** The pill's ✕ shows one translucent line for a few seconds, "내 정보에서 다시 볼 수 있어요" (the shared hint line, with no button). 내 정보's 보기 goes to the map, opens the list and brings the pill back.
3. **The Assistant opens it.** Asked for the guide, or for what one of its quests answers, the Assistant answers in one sentence and the app opens that quest's guide, or the list, with the chat lowered. Closing the guide brings the chat back. The server's getTutorial writes `guide: { questKey }` in the reply. This is a reply field and not a client capability, since a main server refuses a capability it does not know. A server without the change leaves the field out and the app opens nothing.
4. **퀘스트에 넣기.** A quest's guide makes a Quest of the User's own: taken alone, with no time, at the guide's places, and with one step per guide step (POST /quests/own with `subQuests`). The button then reads "퀘스트에 넣었어요". The 관정 card's buttons read "AI로 예약" and "AI로 반납".

## Acceptance criteria

- [ ] The list and a quest each show a top card that folds to one line by its grip, over the frame's own bottom card.
- [ ] ✕ on the pill shows the hint line, which leaves on its own; 보기 in 내 정보 opens the list with the pill back.
- [ ] A reply with `guide` opens that quest's guide or the list, with the chat lowered; closing it shows the chat again, without 가는 길 보기.
- [ ] 퀘스트에 넣기 makes the Quest with a step for each guide step, and the button then says it did.
- [ ] Each part has a test that fails before it is built.
