# 134: Nothing opens above its place

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for review)
PRs: the place card's seats line, and the answer sheet's header (two PRs, two causes).

Native files: none. Releases: an app OTA update only.

## What happens now

The owner keeps reporting one class of fault on his phone: a card coming up over the map shows for a moment higher than where it settles, and the chat reopened from "이어서 · …" shows for a moment taller than its resting place.

His recording of 2026-11-30 23:51 (`267-card-and-chat-jump-up-then-settle-2351.mp4`, 24 fps), measured frame by frame (top edge in video px; about 1.09 dp each):

| Change                            | Frames  | Top edge                          | Rests at | Overshoot                         |
| --------------------------------- | ------- | --------------------------------- | -------- | --------------------------------- |
| 관정관's card opens               | 26–30   | — → **307, 307, 307** → 335       | 335      | **28 px for 3 frames (≈ 125 ms)** |
| The card leaves on 좌석 현황      | 54–55   | 336 → gone                        | —        | none                              |
| The answer sheet opens            | 77–80   | — → 452, 451, 451                 | 449–451  | ≤ 3 px                            |
| The sheet reopens from "이어서"   | 127–129 | — → 449, 449                      | 449      | none at 24 fps                    |

His earlier recording (2026-11-30 14:15, frames 49–53), a reopen from "이어서": 453 → **400** → 446 → 446 → 453, one frame about 50 px (≈ 55 dp) too tall.

Two causes:

- **The place card:** at 23:51 관정관's card drew "좌석 현황을 읽고 있어요" though nothing was bookable at that hour, then dropped the line when the read found nothing, and its top fell by the line's row. A failed read dropped the line the same way.
- **The answer sheet and every sheet on `OpenCard`** (the answer, the made Quest, a 파티 scene, the guide): its place is a translation (`offset`, on the UI thread) from where it is laid out (`header + room + footer room`, by React's commit). Its header's height is measured after the first layout, where the phone already lays it out at 60. When the measure arrives, one render moves `room` and `offset` by −60 each; they reach the screen by two different paths, and in the frame between them the sheet stands 60 off its place.

## What changes

| Moment                                   | Was                                                       | Now                                                                       |
| ---------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------- |
| 관정관's card, nothing bookable now      | "좌석 현황을 읽고 있어요" for a tick, then no line        | no line from the first frame, and nothing is read                         |
| 관정관's card, a read that fails         | the reading line, then no line                            | the reading line, then "좌석 현황을 읽지 못했어요" in the same row        |
| Any `OpenCard` sheet opening or reopening | its header counted 0 until measured; the measure moved its place and its layout a frame apart | its header counted at the height it is laid out at (`cardTopHeight`: every part of it has a fixed height) from the first render; the measure only confirms it |

## Acceptance

- [x] `study-seats-line.unit`: no reading line when nothing is bookable now; a failed read keeps the row (failing before).
- [x] `frame-card-opens-in-place.unit`: each commit places the sheet where it rests, its header measured after or before its content (60 off before).
- [ ] The two changes measured on the sessions emulator (not done: the emulator was in other sessions' use).
- [ ] Checked on the phone.

## Comments

### Agent usage (2026-12-01)

- Agent time: about 1 h 50 min in one session (an estimate; about half of it waiting on tests under a machine load of 27–32).
- Tokens (estimates, no subagents): input about 28 M, of which cache reads about 27 M and cache writes about 0.5 M; output about 70 k.
