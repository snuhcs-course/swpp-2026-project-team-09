# 118: A let-go past the close point leaves the sheet where the finger left it

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for review)
Blocked by: [114](114-drag-hint-flash.md) (#896), on whose branch it is built.

Native files: none. Releases: an app OTA update only.

## What happens now

The owner's phone recording (2026-11-30 14:15, a build with #896), 24 fps, frames 74–79 of a drag to close:

| Frame  | Sheet's top edge (video px) | What shows         |
| ------ | --------------------------- | ------------------ |
| 74     | 455                         | drag starts        |
| 75     | 505                         |                    |
| 76     | ≥556                        | the hint appears   |
| 77, 78 | **446 (low)**               | the hint still on  |
| 79     | —                           | the answer is gone |

About 110 video px (about 120 dp) straight back up to low for about 80 ms, at the let-go. #896 removed the sheet's render as the hint came, which was not the cause of this step.

Cause: on a let-go past the close point, `closeNow` (`card-motion.ts`) set `drop.value = 0` on the UI thread at once, putting the card back at low, while the frame itself goes only with React's later commit; in between the card stood at low under the hint.

## What changes

| Moment                       | Was                                       | Now                                                              |
| ---------------------------- | ----------------------------------------- | ---------------------------------------------------------------- |
| Let go past the close point  | the card back at low until the frame goes | the card stays where the finger left it until the frame goes     |
| A close that keeps the frame | (as above)                                | the card springs back to low (picking a place ends)              |
| The hint                     | mounted when the drag passes the point    | always mounted, shown by an opacity from `past` on the UI thread |

Seen on the sessions emulator after the fix: the top edge goes 1608 → … → 1944 with no step back, and stays at 1944 after the let-go until the answer closes.

Not fixed here: the reopen from "이어서 · …" (frames 49–53: 453 → 400 → 446 → 446 → 453, one frame about 50 px too tall). The low step is set three times after the card mounts (header 0 → 60, stage 802 → 890, footer room 98 → 156 → 154); the emulator draws nothing until they settle, so which one lands a frame apart is still to be measured on the phone.

## Acceptance

- [x] `answer-close-letgo.unit`: the card is still down when close is called; a card that stays springs back to low (failing before).
- [x] `answer-close-hint-render`: passing the close point re-renders neither the hint nor the sheet (failing before).
- [ ] Checked on the phone.

## Comments
