# 141: A 파티's event line opens the event's details

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for the phone)

Native files: none. Releases: an app OTA update only.

## What happens now

The user's phone on 2026-12-01: in a 파티's 모집글 (찾기's sheet), the grey box's last line is the Global Event the 파티 goes with, drawn in the link colour with a calendar icon. A press on it opens nothing. The place line above it, also blue, opens a sheet with the place on a map.

The room already had the line that opens the event: `RoomEvent`, a blue line with a › whose press shows the 행사 tab's `EventDetailSheet` without its party button. The 모집글 drew a plain `InfoLine` in blue instead.

## What changes

The room's line becomes the one shared part, `EventLine` in `post-content.tsx`, and the 모집글 draws it too. It takes the place line's press feedback (dimmed while pressed) and says "행사 자세히 보기" as its hint. An event the 행사 list does not hold (ended, withdrawn, the list failed, or not read yet) is drawn in plain words without the › and without a press; the room drew it blue before.

| Place                           | Was                                    | Now                                                                     |
| ------------------------------- | -------------------------------------- | ----------------------------------------------------------------------- |
| 찾기's 모집글 sheet             | blue, opens nothing                    | blue with ›, opens the event's detail over the sheet                    |
| 파티 모집글 screen (`/post/…`)  | blue, opens nothing                    | blue with ›, opens the event's detail over the screen                   |
| The room's box                  | blue with ›, opens the detail          | the same part; also dims while pressed                                  |
| An event the list does not hold | blue without › (room), blue (모집글)   | plain words, no ›, no press                                             |
| 찾기's card, 내 파티's card     | blue, the card's press opens the 파티  | unchanged: the card takes the press, and the 파티 it opens has the link |
| The Assistant's 파티 card       | the 공식 행사 badge, not a link colour | unchanged                                                               |
| The join sheet                  | the event's title is not drawn         | unchanged                                                               |
| An invitation's card            | the event's title is not drawn         | unchanged                                                               |
| The 파티 scene on the map       | the event's title is not drawn         | unchanged                                                               |

The detail opened from a 모집글 or the room has only "원문 보기" (when the event has a page): no "파티 찾기/모집" or "모집 중인 파티", so the reader of a 파티's post is not sent to start or look for another 파티 from inside it. Its close button, its scrim and Android's back close it and leave the 모집글 as it was.

## Acceptance

- [x] The 모집글 sheet's event line is a button with ›, opens the detail without the party button, and back and the close button return to the sheet (`party-find-sheet.integration`, failing before).
- [x] The 모집글 screen's line opens the detail, and back returns to the screen (`party-post.integration`, failing before).
- [x] An event the list does not hold, or whose list failed, is plain words without › or press, in the 모집글 and the room (`party-find-sheet.integration`, `party-post.integration`, `room-event.integration`, failing before).

## Comments

### Agent usage (2026-12-01)

- Agent time: about 1 hour 10 minutes in one session (an estimate), most of it waiting on the tests under a loaded machine.
- Tokens (estimated from the session's context, no subagents): input about 5.6M, of which about 5.4M cache reads and 0.17M cache writes; output about 25k.
