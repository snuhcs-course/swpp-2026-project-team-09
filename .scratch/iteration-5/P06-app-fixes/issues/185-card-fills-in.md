# 185: A building's card fills in without moving

Status: ready-for-human

Native files: none. Migrations: none. Releases: an app OTA update.

## What was wrong

The owner's phone, 2026-12-02: a building's card opened with a momentary "…" mark while its answer was asked, then changed height when the answer came.

## What changes

- While the tap is asked, the card draws its real parts (the owner's own design): the way's row with its navigation icon and "…" where the words will be, and 길찾기 in its usual place. For a plain building nothing moves when the answer comes.
- A press on 길찾기 before the answer is held and routes once the answer gives its way.
- A screen reader hears "보는 중이에요" on the row, as a progress bar, which Android announces.
- Cards that still grow after the answer (a shuttle way's second line, a restaurant's menu with its layer off, an event with no mark, Friends inside the building) keep their first row and button in place; the lines are added below.

## Acceptance

- [x] `card-login-and-waiting.unit` (the waiting rows equal a plain building's), `building-card.integration`, `building-press.integration`.
- [x] On the owner's phone in the preview: "안흔들려."

## Comments

### Agent usage (2026-12-02)

- Agent time: about 1.5 hours, an estimate.
- Tokens: not measured apart from the session's other tickets.
