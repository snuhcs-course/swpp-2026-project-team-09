/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// How the timetable reading's metric compares a block's name and room with the truth's (P06 ticket 217).

const CUT_MARK = /\s*(?:…|\.{3})$/u;
const ROOM_NOTE = /\s*\([^()]*\)?$/u;

// A name as compared: NFC, trimmed, its runs of white space one space, and the cut mark "…" at its end dropped,
// since the app stores a name printed cut without the mark (`completedNames`). A space added or dropped inside the
// name stays a difference.
export function comparedName(name: string): string {
  return name.normalize('NFC').trim().replaceAll(/\s+/gu, ' ').replace(CUT_MARK, '');
}

// A room as compared: NFC, no white space around its hyphens, and a note in brackets at its end, closed or cut,
// dropped (`checkedRoom`'s form); empty is none.
export function comparedRoom(room: string | null): string | null {
  const tidied =
    room
      ?.normalize('NFC')
      .replaceAll(/\s*-\s*/gu, '-')
      .trim()
      .replace(ROOM_NOTE, '') ?? '';
  return tidied === '' ? null : tidied;
}
