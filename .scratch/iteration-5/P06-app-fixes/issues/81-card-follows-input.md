# 81: An open card comes down with the AI's input when the AI is lowered

Status: ready-for-human
Blocked by: ticket 77 (the 식당 card at the bottom, one frame for every card), on whose branch this is built.

Native files: none. Releases: an OTA update.

## What was wrong

- The user (2026-11-29): "채팅칸을 내릴 때 부드럽게 카드도 내려올 수 있나?" On the everyday map, with a card open, the bar's middle lowered the AI: the input "무엇이든 물어보세요" slid down out of sight (A04 ticket 13), but the card stayed where it was, over an empty band where the input had been.

## What changes

- Every card on the map stands in `CardFrame`, and the frame follows the input's slide. While the AI is lowered, the card comes down from 72 to 10 above the navigation, the same 10 it keeps above the input. When the AI is raised, the card goes back up with the input.
- The card is moved by the same animated value as the input (`useAway`'s `down`, 220 ms, ease-out cubic), so the two move as one. `MainScreen` makes the slide (`useLoweredAway`) and hands it to the input's layers (`MapBottom`'s `away`) and, through `LoweredSlide`, to the card (`useFollowsLowered`).
- What stands over an open card reads the same place (`cardBottom` in `layout.ts`): the map's credit and Kakao's logo, the lists' bottom and the toast over the card. `room.lowered` is now known before the toast reads it (`useRoom`).
- The map's camera does not depend on the card's place. The map's `inset` only places the credit and the logo, and pressing a mark selects it without moving the camera.

## Every card kind

Every kind in `CardFrame` follows the input: 식당, 행사, 파티, 퀘스트, place group, a Friend, a 파티 member, a shuttle stop or vehicle, a 공부공간 building, a pressed building's place card, my own card and "어디까지 보이나". The first run's card follows too (PR 827's review). It is not a `CardFrame`, but it stands at the same place and reports the same `room.cardHeight`, which the credit, the lists and the toast read. If it stayed put, the credit and Kakao's logo would be hidden under it. A received invitation's card and a made Quest's card have their own frames and report the answer frame's height, which the lowered AI does not change, and the AI input is not shown with them.

## Acceptance criteria

- [x] With a card open, lowering the AI brings the card 62 down, and raising it takes the card back (`card-follows-input`, a 행사 card and a Friend's; fails before).
- [x] The first run's card comes down and goes back up with the input as well (`main-first-run`, a new case; fails before).
- [x] The credit on the card, the lists' bottom and the toast over the card come down with it (`main-layout`: three cases, failing before; the case that said the lowered AI does not move a card is rewritten).
- [ ] The motion, both ways, on the phone in the preview build.
- [x] No native file changes; lint, format and types pass for all of `mobile`.
