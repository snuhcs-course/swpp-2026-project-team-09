/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Throwaway branch for P06 ticket 213's phone check, never merged: what one reading took the old way, where the phone
// finds the blocks. Printed by a development build only, whose Metro shows it.

export interface ServerTimes {
  findingMs: number;
  modelMs: number;
  checksMs: number;
}

export interface ReadingTiming {
  shownMs: number;
  phoneFindingMs: number | null;
  ended: string;
  usedGrid: boolean | null;
  server: ServerTimes | null;
}

// The server's times from its answer, which this branch's types do not name: a server of P06 ticket 213 sends them.
export function serverTimes(answer: object): ServerTimes | null {
  const times: unknown = 'times' in answer ? answer.times : null;
  if (times === null || typeof times !== 'object') {
    return null;
  }
  const number = (name: string): number | null => {
    const value: unknown = Reflect.get(times, name);
    return typeof value === 'number' ? value : null;
  };
  const [findingMs, modelMs, checksMs] = [number('findingMs'), number('modelMs'), number('checksMs')];
  return findingMs === null || modelMs === null || checksMs === null ? null : { findingMs, modelMs, checksMs };
}

export function printReading({ shownMs, phoneFindingMs, ended, usedGrid, server }: ReadingTiming): void {
  if (__DEV__ && process.env.NODE_ENV !== 'test') {
    const times =
      server === null
        ? 'server times none'
        : `server finding ${String(server.findingMs)} ms · model ${String(server.modelMs)} ms · checks ${String(server.checksMs)} ms`;
    console.log(
      `[timetable reading] old way · ${ended} · picked to shown ${String(shownMs)} ms · phone finding ${String(phoneFindingMs)} ms · grid ${String(usedGrid)} · ${times}`,
    );
  }
}
