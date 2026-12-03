/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { isApplicationAt } from './application-lines.js';
import { type AnsweredSession } from './judgement-answer.js';
import { isSameDay, type JudgedTime } from './judgement-time.js';
import { enclosingLines } from './quoted-lines.js';

// extra.snu's row of a session, as the worker writes it into the description: "[1회차] 기간: … / 장소: …".
const SESSION_ROW = /^\[\d+회차\]/u;

// A weekday or an hour a line writes: "(화)", "화요일", "매주", "10:00", "2시".
const WEEKDAY_OR_HOUR =
  /[월화수목금토일]요일|\([월화수목금토일]\)|[월화수목금토일]\s*[~-]\s*[월화수목금토일]|매주|평일|주말|\d{1,2}:\d{2}|\d{1,2}\s*시(?![간작])/u;

function isMidnight(time: JudgedTime | null): boolean {
  return time?.clock?.hour === 0 && time.clock.minute === 0;
}

// A span that says nothing of when the event is open: both its ends at 00:00, which extra.snu writes where it has no
// time, or extra.snu's row of a session over several days, which often stands for a series of sittings, when no other
// line of the body writes a weekday or an hour. Set C's c-111, five weekly classes in one row "2026.09.16. 00:00 ~
// 2026.10.28. 00:00", is such a span.
// `quoted` are the whole lines its start and end were quoted from, `lines` every line of the post, its title first.
export function isPlaceholderSpan(
  start: JudgedTime | null,
  end: JudgedTime | null,
  quoted: string[],
  lines: string[],
): boolean {
  if (isMidnight(start) && isMidnight(end)) {
    return true;
  }
  if (quoted.length === 0 || !quoted.every((line) => SESSION_ROW.test(line))) {
    return false;
  }
  // The title is the first line, and the application period's line writes its own hours.
  return !lines.some(
    (line, index) =>
      index > 0 && !SESSION_ROW.test(line) && !isApplicationAt(lines, index) && WEEKDAY_OR_HOUR.test(line),
  );
}

// Each day a period is held becomes a sitting of its own, which needs the period's hours unless a day alone may be
// published, and a placeholder span is no period at all.
export function periodHasTime(
  { period, lines: quoted }: AnsweredSession,
  start: JudgedTime | null,
  end: JudgedTime | null,
  lines: string[],
  dayOnly: boolean,
): boolean {
  const spanLines = enclosingLines([...quoted.start, ...quoted.end], lines);
  const hours = period !== null && (period.hours.start !== null || dayOnly);
  return hours && !isPlaceholderSpan(start, end, spanLines, lines);
}

// A day alone is stored at 00:00 and would show as 00:00 on its card, and the site writes 00:00 where it has no time.
// An end given as a day alone would be stored at 00:00 of that day too. With DAY_ONLY_PUBLICATION a day alone passes, which the app shows as "시간 미정", and a period without hours, whose
// days are days alone.
export function hasTimeOfDay(
  session: AnsweredSession,
  [start, end]: [JudgedTime | null, JudgedTime | null],
  lines: string[],
  dayOnly: boolean,
): boolean {
  if (session.period !== null) {
    return periodHasTime(session, start, end, lines, dayOnly);
  }
  const startClock = start?.clock ?? null;
  const timed = startClock !== null && (startClock.hour !== 0 || startClock.minute !== 0);
  return timed ? end?.clock !== null : dayOnly && start !== null && (end === null || isSameDay(end, start));
}
