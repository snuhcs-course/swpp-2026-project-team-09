# 51: The time card shows a time set by hand running into the User's own items, on the bar alone

Parent: [P01 spec](../spec.md)
Status: ready-for-human

Blocked by: [50](50-hand-time-overlap.md), the main server's part (merged).

Native files: none. Releases: an app OTA update.

## What happens now

The shared time card stops at the User's own items. The user, 2026-11-30: "때로는 수업을 한 10분 늦게 가는 것을 생각할 수도 있긴 하잖아". On his check of the same day, a lunch before his own 공개 파티 at 13:00 showed nothing after the span: "그 뒤에 무슨 일정이 있는지 안보여".

## What changes

- **The track:** the folded track passes the User's own items, an hour into a long one at most; a Friend's still bounds it.
- **The drag:** a drag sends `window.byHand`, and a whole move into his own item sends both ends.
- **The overlap:** it is drawn over the band in the warning colour, with a white edge and at least 6 points wide, during the drag and after. There are no words for it (the user: "텍스트 자체가 필요없고"). A Friend's stretch still says "· 민수가 안 돼요".
- **The note under the bar:** it says both sides, what ends before the span and what starts after it, by kind ("13:00 파티").

## Acceptance

- [x] `features/hand-time-overlap.unit`, `time-band-overlap.unit`, `features/red-follows.unit`, updated `band-move.unit` and `features/band-moving-words.unit`.
- [ ] A picture of the card with a time dragged into a Class.

## Comments
