# 142: One button-row part for the cards over the map and the answer

Status: ready-for-human
Blocked by: nothing.

Native files: none. Migrations: none. Releases: none (nothing draws the part yet).

## What was wrong

The cards over the map and the answer's fixed row draw their buttons with one `Button`, but each card sets its own count, order, fill and width. The main button is on the left on some cards and on the right on others. Widths come in five forms, and a building's card can show four cells. On 2026-12-01 the user approved one rule for every card. This ticket makes the part that carries the rule. Tickets 143 and 144 move the cards onto it, and the answer's row moves onto it in another session.

## What changes

- `ButtonRow` (`design-system/button-row.tsx`). A caller names a `main` and an `other` action (`RowAction`: label, press, busy, disabled, icon, accessibility label, testID, danger), and the part sets:
  - at most two cells: one takes the row's width, two are of one width;
  - the main action filled navy on the right, the other outlined on the left; a row with only the other is one outlined button;
  - `danger`: outlined in the danger colour, for what cannot be undone;
  - `size`: `card` is 40 high with one line of words; `bar` is 50 high and fully rounded in the larger type, for the answer's row beside the AI input;
  - `back`: the armed step of an act that cannot be undone (P01 ticket 21), a round grey ✕ of the row's height on the left, in the other's place;
  - `stackWhenLong`: where either label does not fit its half on one line at the phone's font size, as measured, the two stand one above the other, the other first, each the row's width (as the answer's `ChoiceRow` does). It is off by default, so a card's words stay on one line;
  - `style` for the row's own place, such as a footer's padding.
- `ActionRow`: an action past the two cells, as a line of the card (its words in navy, then "›"), 44 high.
- `Button` takes a `testID`.
- The catalogue shows the part in each form.

## Acceptance

- [x] Every rule is pinned (`design-system/button-row.unit`). It failed before because the part did not exist.
- [x] Nothing on screen changes: no card imports the part yet.

## Comments
