# 85: A card on the map is the chat's context

Status: ready-for-human
Blocked by: nothing. Item 1 of the same proposal (관정관's 좌석 현황 opening the seats view without the Assistant) waits on the user's choice and is not here.

Native files: none. Server: none. Releases: an OTA update.

## What was asked

- The user (2026-11-29), "진행해봐" on the card-to-AI proposal (`.scratch/iteration-5/notes-ko/handoff/card-to-ai/index.html`): every card attaches to the AI conversation the same way, by pressing the input; the card and the keyboard are never up together. App only, no ids sent ("고유번호는 필요 없을 듯").

## What changes

- While a card is open on the everyday map, the input reads "<name>에 대해 물어보세요".
- When the input takes the focus with a card open, the card folds into a chip over the input, like an attached file: the kind's coloured square, the name, and ✕. The examples over the keyboard become ones that fit the kind and that the Assistant can already answer by the name. They are kept in one table, `CONTEXT_KINDS` in `features/assistant/card-context.ts`.
- ✕ drops the card, and the input reads "무엇이든 물어보세요" again. A press on the chip's body puts the keyboard down and opens the card again. One card is attached at a time, and it lasts for the conversation it is sent in; 새 대화, or taking up another conversation, drops it.
- Sending: the question goes to today's ask call unchanged, as plain words with the card named in front, such as "학생회관식당(식당)에 대해: 지금 열었어?". One helper builds it (`askedWith`), with one word per kind.
- The answer's caption, the question rows and 이전 대화 show only the kind's small square before the User's own words, never the name or the words in front, so the question is not cut. The "이어서 · …" chip and the words put back after a failure show the User's own words. One helper reads the words back (`readAsked`).

## Kinds

| Card | Attaches as | Examples |
|---|---|---|
| 공부공간 | 공부공간 | 지금 자리 있어? · 몇 시까지 해? · 여기서 같이 공부할 사람 |
| 식당 | 식당 | 오늘 메뉴 뭐야? · 지금 열었어? |
| 행사 | 행사 | 같이 갈 파티 있어? · 언제 어디서 해? |
| 파티, a shared Quest | 파티 | 일정 알려줘 |
| A shuttle stop | 정류장 | 다음 셔틀 언제 와? |
| A pressed building, a place group | 건물 | 여기 가는 길 · 이 건물 식당 있어? |
| A Friend, a 파티 member | nothing: the card closes as the keyboard comes up (a policy matter left for later) | the usual |
| A shuttle on its way, my own card | nothing: the card closes | the usual |

## Acceptance criteria

- [x] With a card open the input names it; the focus folds it into the chip, with no card, and the kind's examples (`card-context-chip.integration`).
- [x] The question sent carries the card named in front, and the caption shows the kind's square and the User's own words (same file).
- [x] ✕ drops it, and a question goes as typed; the chip's body opens the card again (same file).
- [x] A Friend's card attaches nothing and closes; an attached card lasts for its conversation and goes with 새 대화 (`use-card-ask.unit`).
- [x] Each kind's words, built and read back (`features/card-context.unit`).
- [ ] On the phone in the preview build: the chip above the input with the keyboard up, and the answer's caption with the square.
