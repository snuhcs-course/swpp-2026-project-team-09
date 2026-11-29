# 98: A card on the map is as tall as what it holds

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for the phone)
Blocked by: [92](92-place-card-tabs.md), whose branch this one is built on.

Native files: none. Releases: an app OTA update only.

## What happens now

The user's phone on 2026-11-30, with #845 in the preview build: a single 공식 행사 card with a two-line title ("기후·환경경제학 신진 학자 세미나 (12/4)") and three lines is shorter than what it holds. Its "같이 갈 사람 찾기" pokes out of the card's white box and is half under the AI input.

The card's frame is one view for every card on the map. #845 gave it a layout animation (`LinearTransition`) while a place's tabs card is open, so that its height follows a tab change. The view stays the same when a single card replaces a tabs card. Reanimated then held the frame at the height it was animating to, which the new content outgrew. The frame's bottom stays 10 above the input, so the content below the held height falls out of the box and over the input.

## What changes

| Place                           | Was                                           | Now                                        |
| ------------------------------- | --------------------------------------------- | ------------------------------------------ |
| The card's frame on a tabs card | a layout animation of its height              | none: it takes its content's height        |
| A single card after a tabs card | could keep the tabs card's animated height    | as tall as its own content                 |
| A tab change                    | the height animated, the new content faded in | the new content fades in; the height snaps |

Checked, every card on the map: they all draw in the same frame (`CardFrame`: the thing's card, a Friend's, "어디까지 보이나", the User's own, a pressed building's, a place's tabs). Its bottom is fixed 10 above the input and it grows upward with its content, so none can reach the input once the frame takes its content's height. No other view in `src` has a layout animation.

## Acceptance

- [x] The frame holds no layout animation, on a tabs card or on the single card drawn after it (`card-frame-height.unit`, failing before).

## Comments
