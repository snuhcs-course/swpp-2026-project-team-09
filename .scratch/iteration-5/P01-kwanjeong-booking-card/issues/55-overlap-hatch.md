# 55: The time card's overlap as a hatch

Parent: [P01 spec](../spec.md)
Status: ready-for-human (merges after the alpha test)

Blocked by: none. Follows 50 and 51 (the overlap of a time set by hand).

Native files: none.

## What happens now

The user, 2026-11-30, picture 240: dinner dragged to 17:46 over his 파티 until 18:00. He found it "UI가 살짝 아쉽다":

- the 14 minutes show only as a small dark pill beside the handle;
- the band's fill hides the 파티 bar under it;
- "· 18:00 파티 끝" is gone from under the bar;
- the map's start chip goes from "18:00 303동" to "303동".

## What changes

The user chose the proposal's 가안: "최종 권하는 모양이 빗금이라는거지? 진행해도 좋을듯. 아니면 빗금을 회색으로 해도 되고".

- The shared part is drawn at the band's full height as diagonal stripes in one token, `overlapHatch`. Its gaps are clear, and the item's grey bar runs on under them. It is at least 8 pt wide, and the handles are drawn over it.
- `overlapHatch` defaults to the app's coral (`color.meal`). Grey (`color.inkMuted`) is the second named value; switching is one line in `tokens.ts`.
- The note under the bar still names the edge of an item the span runs into, on its side.
- Where the User sets out from still names the end of an item the meal was moved to run into: the map's chip "18:00 303동" and the mark rows' "18:00 파티 끝".

## Acceptance

- [x] An overlap at the start, at the end, and on both sides; a 10-minute sliver; a fixed-time card with no handles; the largest font (`time-band-hatch.unit`).
- [x] The notes while overlapping (`hand-time-overlap.unit`).
- [x] The start chip (`answer-meal-start.unit`).
- [ ] The user compares coral and grey on his phone.

## Comments
