/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { isApplicationAt } from './application-lines.js';
import { writtenDays } from './judgement-time.js';

const KOREA_OFFSET_MS = 9 * 60 * 60 * 1000;

// Whether a post whose sessions the rules read writes a day none of them is on, other than an application period: an
// exhibition of two days whose opening the rules read (set C's c-075). Such a post is still judged (P05-133).
export function namesOtherDays(text: string, readStarts: Date[]): boolean {
  if (readStarts.length === 0) {
    return false;
  }
  const read = new Set(
    readStarts.map((at) => {
      const korea = new Date(at.getTime() + KOREA_OFFSET_MS);
      return `${korea.getUTCMonth() + 1}/${korea.getUTCDate()}`;
    }),
  );
  const lines = text.split('\n');
  return lines.some(
    (line, index) =>
      !isApplicationAt(lines, index) && writtenDays(line).some(({ month, day }) => !read.has(`${month}/${day}`)),
  );
}
