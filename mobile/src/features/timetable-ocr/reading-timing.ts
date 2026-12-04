/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ServerReadingTimes } from '@/api/timetable-reading-types';

// What one timetable reading took, to compare the ways of reading on a real phone (P06 ticket 213): from the picture
// picked to the result shown, how it ended, and the server's own times when it gave them. Nothing of the picture or
// of what was read.
export interface ReadingTiming {
  shownMs: number;
  ended: 'made' | 'not made' | 'no class' | 'failed';
  // The server placed the blocks on a grid, its own or the phone's; false on the whole picture's reading.
  usedGrid: boolean | null;
  server: ServerReadingTimes | null;
}

// Printed by a development build only, the phone-preview build among them, whose Metro shows it. A released app prints
// nothing, and nothing is sent anywhere.
export function printReading({ shownMs, ended, usedGrid, server }: ReadingTiming): void {
  if (__DEV__ && process.env.NODE_ENV !== 'test') {
    const times =
      server === null
        ? 'server times none'
        : `server finding ${String(server.findingMs)} ms · model ${String(server.modelMs)} ms · checks ${String(server.checksMs)} ms`;
    console.log(
      `[timetable reading] ${ended} · picked to shown ${String(shownMs)} ms · grid ${String(usedGrid)} · ${times}`,
    );
  }
}
