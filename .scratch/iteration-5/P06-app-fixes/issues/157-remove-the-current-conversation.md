# 157: The current conversation can be erased

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for the phone)

Native files: none. Releases: an app OTA update only.

## What happens now

The list of questions, opened from the answer's caption or from the map's "지난 대화" chip, gives each kept conversation a trash, "이 대화 지우기", and the "이전 대화" header a "모두 지우기". The current conversation has neither: P04 ticket 49 made it never erased. The owner's picture of 2026-11-30 shows the caption's list with the one row "05:16 예술관 음대1 어디", tinted, and no way to remove it.

## What changes

The current conversation's latest question carries the same trash: the same icon, at the same place (the row's right), with the same accessibility label. A press erases the conversation at once, with no dialog, as a kept conversation's trash does:

| What | After the trash |
| --- | --- |
| The answer frame | gone; the everyday map is back, with its layers. The camera stays where it was: the frame closes because the conversation holds nothing, not by ✕, which sends the camera back |
| A reply on its way | dropped as 그만 drops it: it shows nothing when it comes |
| The "이어서 · …" chip | none |
| The bar's middle (`ready`) | its 1 goes: "지도", with no count |
| A card attached to the conversation (`use-card-ask.ts`) | dropped: it was bound to the conversation's first message, which is gone |
| Kept conversations | stay; the map offers them as before, "지난 대화 N" (`mapChipOf`: the current one first, then the kept ones' count) |
| An answer's scene (marks, a seat's ticket, 길찾기 beside the input) | gone with the conversation |
| A seat or room already booked from it | not cancelled. Erasing asks nothing of the library, and the booking stays among 오늘's 예약 tickets |
| The main server | keeps no conversation (`useChat`: "the server keeps none of it"), so nothing is sent |

"모두 지우기" stays as it was. It stands in the "이전 대화" header, it reads as that group's, and its dialog says "지금 대화는 그대로 남아요."

## Acceptance

- [x] `answer-remove-current.integration` covers four cases: the trash on the current question erases it back to the everyday map, with no chip and an empty input; a reply on its way is dropped; kept conversations stay, offered as "지난 대화 1"; and pressing the bar's middle twice afterwards brings the AI back up empty. All four failed before the change.
- [x] `answer-remove-current-booked.integration`: with a booked seat on screen, the answer and its mark leave the map, and `setCancelBooking` is never asked. It failed before the change.
- [ ] Checked on the phone: ask anything › open the caption › delete the current conversation → the everyday map, with no chip.

## Comments

### Agent usage (2026-12-01)

- Agent time: about 50 min, one session (open-jump), an estimate. Most of it was integration tests running slowly under a machine load of about 30.
- Tokens: not readable from this session's tools. The session also covers tickets 134 and 152, so they can't be split per ticket.

PR: #948.
