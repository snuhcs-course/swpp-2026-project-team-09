# 108: The map's right-bottom controls come down with the chat bar

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for review)
Blocked by: None.

Native files: none. Releases: an app OTA update only.

## What happens now

The user's phone on 2026-11-30: "채팅칸 내릴 때 우측 하단에 있는 것도 같이 내려와야 하지 않나? 자연스럽게 내려오도록 해줘." With the chat bar put away (the bar's middle button), the AI input and the lines over it slide down out of sight, the map's credit line goes down to the tab bar, and an open card comes down with the input's slide (P06 ticket 81). The + / − / locate stack and the layers button stay where they stood over the bar, with a tall empty band under them.

## What changes

| Place                             | Was                          | Now                                                                  |
| --------------------------------- | ---------------------------- | -------------------------------------------------------------------- |
| The zoom stack, chat bar put away | stays over where the bar was | comes down by the input's room (`CARD_DROP`), on the bar's own slide |
| The layers button and its stack   | stays                        | the same                                                             |
| Either, chat bar back             | (unchanged)                  | goes back up on the same slide                                       |
| An open card                      | comes down by `CARD_DROP`    | unchanged: the same value and the same slide                         |

One wrapper, `FollowsLowered` (`lowered-away.tsx`), moves what stands over the input by the same `CARD_DROP` and the same shared slide (`LoweredSlide`, 220 ms, ease-out cubic) as the card. The zoom stack now stands inside the slide's provider on the map screen.

Checked: with the keyboard up or an answer sheet up the bar is not put away, so nothing moves; the zoom stack gives way to a bottom card, the layer stack and the answer frame as before; the chips over the input slide away with it, so the controls never stand under them. The credit line moves by the map's own padding, as before.

## Acceptance

- [x] The zoom stack and the layers button are moved down by `CARD_DROP` once the bar is put away, and stand still while it is up (`controls-follow-lowered.unit`, failing before).

## Comments
