# 149: "관정관 몇 시까지 열어?" is answered with the hours, not as 미구현

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none.

## What happens now

Asked from the 관정관 card "몇 시까지 열어?", the model calls `findLibrarySpace` with the words "관정관" and no space id, since the words name the building and no space of it. The tool answers `unsupported` with "아직 미구현이에요." alone, and the reply says the hours cannot be told. In the chat suite's run of 2026-12-13 this was 2 of the 3 runs of `grid-study-card-kwanjeong-hours`; in the third the model passed the 열람실 ids itself and answered 23:00.

## What changes

- `findLibrarySpace` with no id, when the words are the library's own name (관정, 관정관, 관정도서관, spaces aside): `found` with no space and `building`: the name and `hours`, the hours of the spaces bookable here, those with the same hours together (`hoursOfBookable`, `main-server/src/assistant/library/library-parts.ts`).
- With no id and other words, as before: `unsupported`, 미구현, and what is supported.
- The tool's description says that a question about the library as a whole is passed with that name alone as the words and answered from those hours, and that a booking or a seat asked with the library's name alone still passes the ids of its seat spaces.

## Acceptance criteria

- [x] `findLibrarySpace` with no id and 관정관, 관정 or 관정 도서관 as the words answers `found` with the building's 열람실 hours, 07:00–23:00 (`test/assistant-library-spaces.integration.test.ts`; it fails without the change).
- [x] `grid-study-card-kwanjeong-hours` and twelve other 관정 cases run again three times on `a6ff3cd96`: 39 of 39 passed.

## Comments
