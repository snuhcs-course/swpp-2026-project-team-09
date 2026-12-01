# 122: A refusal's offer cells show whole at low, and break between words

Parent: [P05 spec](../spec.md)
Status: done

Blocked by: none.

Native files: none. Releases: the app alone.

## What happens now

PR 953's emulator picture of "심심해" at the font size of 1.3: the refusal's three ask offers stand as cells under its one line. The low sheet cuts their bottom edge, and the words break inside a word ("지금 비는 친 / 구", "오늘 볼 만한 / 행사").

- The cut: an answer without a main button gives that row's room to its content. At low, the band under the content's last whole line of words (`Caps.band`) covers the rest in the sheet's colour. The cells come short of the footer, yet the band covers their bottom edge.
- The break: the offer cell is the app's only cell of two lines (`numberOfLines={2}`, a third of the row). Android breaks Korean between any two syllables.

## What changes

- The band stands only over a content that reaches it: a content that ends above the fade at low shows whole, with no band (`lowBandOf` in `card-caps.ts`, used for every answer's sheet).
- A cell's words are each laid out whole in a wrapping row (`CellWords` in `refusal-reply.tsx`), so a second line starts at a word. The label stays the button's accessible name.

## Acceptance

- [x] At 1.3, a line and two-line offer cells over a footer without a main button show with no band (`frame-card-sheet.unit`, new case; failing before).
- [x] "지금 비는 친구" and "오늘 볼 만한 행사" break only between words (`refusal-reply.unit`, new case; failing before).
- [x] Every test of the sheet's steps and of refusal offers still passes (listed in the PR).
