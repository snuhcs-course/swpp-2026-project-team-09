# 77: A 식당's card opens at the bottom, as every card on the map

Status: ready-for-human
Blocked by: nothing.

Native files: none. Releases: an OTA update.

## What was wrong

- The user (2026-11-29): "식당 카드는 언제 왜 위로 갔는지 알아봐줄래? 아래로 내려." On the everyday map, a press on a restaurant's mark (아워홈(901동)) opened its card at the top of the screen, while every other card opens at the bottom above "무엇이든 물어보세요".
- When and why: from the start, by design at the time. P15 ticket 01 (#72, 2026-10-08) drew the 식당 card where the `MapDining` frame put it, at the top of the map (top 52). That kept the 편의기능 button and its stack shown under it, since the menu panel opens from its 메뉴 보기. Every card added since went to the bottom, so the 식당 card was left the only one at the top (`takenBy`: `topCard` for the kind `dining`).

## What changes

- One rule for every kind: an open card takes the bottom, above the AI input (`takenBy`). The 식당 card does what every bottom card does: the two lists stay, and the zoom control and the 편의기능 button give way.
- The card's `top` placement, which only the 식당 card used, is gone (`CardFrame`, `Card`, `SelectedCard`, and `listsHidden`'s term for it). `CardFrame` is the one frame of every card, its place in its style.
- A pull down to close the cards was built and then dropped on the user's word ("쓸어서 닫기는 그냥 뺄 수 있으려나? 시트인 것만 그게 되도록"): the cards close by ✕ only, and only sheets pull down.

## Every card kind on the everyday map

| Kind | Was | Now |
|---|---|---|
| 식당 (`dining`) | top, 52 from the screen's top | bottom, 72 above the navigation |
| 행사, 파티, 퀘스트, place group, a Friend, a 파티 member, a shuttle stop or vehicle, a 공부공간 building | bottom | bottom (unchanged) |
| A pressed building's place card, my own card, "어디까지 보이나" | bottom | bottom (unchanged) |
| Merged study or event pins | no card: the map zooms to them | unchanged |
| A received invitation, a Quest made from a Plan | their own frames, not this card | unchanged |

On the everyday map no card moves the camera when its mark is pressed, so a mark near the bottom can lie under its card. That held for every bottom card already, and now holds for 식당 too.

## Acceptance criteria

- [x] A 식당's card stands at the bottom (72 above the navigation); with it open, the two lists stay, and the zoom control and the 편의기능 button give way. (`dining-layer`, both cases changed; fail on Main.)
- [x] The 식당 card's words, two restaurants at one Place, and 메뉴 보기 behave as before.
- [ ] On the phone, in the preview build.
- [x] No native file changes; lint, format and types pass for all of `mobile`.
