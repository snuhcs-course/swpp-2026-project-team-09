# XXX: The sheet stays under the finger as the close hint comes

Parent: [P06 spec](../spec.md)
Status: ready-for-human

Native files: none. Releases: an app OTA update only.

## What happens now

Dragged down from low past the close point, the shared sheet flashes up to low once as "놓으면 지도 화면으로 돌아가요" comes, then follows the finger again. Every sheet that closes by a drag does it: the answer card, the party scene, the invitation card, the made Quest's card.

The hint's coming was React state twice over: `useCloseSide`'s `setPast` in the sheet (`card-motion.ts`) and the answer frame's own `setPast` for the faded top bar. Each re-rendered the sheet mid-drag, and that commit laid the place React holds (`rested`, low's) over the dragged one for a frame.

## What changes

| Part                      | Was                                       | Now                                                                                   |
| ------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------- |
| Whether the drag is past  | React state in the sheet and in the frame | a shared value, `past`, written by the drag on the UI thread                          |
| The hint                  | rendered by the sheet from its state      | `PastHint`, its own child, which holds whether it shows and hands the drag its setter |
| The top bar's fade        | a style from the frame's state            | an animated style read from `past`                                                    |
| Renders as the hint comes | the whole sheet, and the frame over it    | the hint alone                                                                        |

## Acceptance

- [x] `answer-close-hint-render.integration`: dragged past the close point, the hint shows and the sheet's view keeps the props React last rendered (no render of the sheet). Fails before the change, passes after.
- [ ] Checked on the phone: no flash as the hint comes. Jest draws no animated place, so the flash itself is judged only there.

## Comments
