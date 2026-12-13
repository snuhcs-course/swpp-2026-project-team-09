# 149: "관정관 몇 시까지 열어?" is answered with the hours, not as 미구현

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none.

## What happens now

Asked from the 관정관 card "몇 시까지 열어?", the model calls `findLibrarySpace` with the words "관정관" and no space id, since the words name the building and no space of it. The tool answers `unsupported` with "아직 미구현이에요." alone, and the reply says the hours cannot be told. In the chat suite's run of 2026-12-13 this was 2 of the 3 runs of `grid-study-card-kwanjeong-hours`; in the third the model passed the 열람실 ids itself and answered 23:00.

## What changes

|                                       | Was                                                  | Now                                                                                                           |
| ------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `findLibrarySpace` with no id         | `unsupported`, 미구현, the list of what is supported | The same, and `hours`: the hours of the spaces bookable here, those with the same hours together              |
| The tool's description of that answer | "'unsupported' when no id was given"                 | Adds that a question about 관정관 as a whole names no space and is answered from those hours, never as 미구현 |

The hours come from the catalogue (`hoursOfBookable`, `main-server/src/assistant/library/library-parts.ts`); no name is matched.

## Acceptance criteria

- [x] `findLibrarySpace` with no id answers the 열람실 hours, 07:00–23:00 (`test/assistant-library-spaces.integration.test.ts`; it fails without the change).
- [ ] `grid-study-card-kwanjeong-hours` run again three times.

## Comments
