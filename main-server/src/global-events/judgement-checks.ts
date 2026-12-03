/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-01  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-02  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-05  Opus 5.5   prompted by Jaehyun0320
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { PlaceDto } from '../places/dto/place.dto.js';
import { isApplicationAt } from './application-lines.js';
import {
  type AnsweredSession,
  type JudgedSession,
  type JudgementAnswer,
  type JudgementCheck,
  JUDGEMENT_CHECKS,
} from './judgement-answer.js';
import { type JudgedPost } from './judgement-post.js';
import {
  isSameDay,
  isWrittenClock,
  isWrittenDay,
  type JudgedTime,
  rangesEndIn,
  readJudgedTime,
  type WrittenDay,
  writtenDays,
} from './judgement-time.js';
import { isElsewhere, namedPlace } from './named-place.js';
import { nameInLines, periodInLines, periodQuoted } from './names-and-periods.js';
import { openDays } from './period-days.js';
import { periodHasTime } from './placeholder-span.js';
import { enclosingLines, normalised, quotedPieces } from './quoted-lines.js';
import { type PostSourceSettings } from './post-sources.js';
import { verdictOf } from './session-verdict.js';
import { sessionNumber, timesConsistent } from './times-consistent.js';

// The server's checks of a Judgement (ADR 0008). The model decides nothing: a session is published only when every
// check passes, and a check that cannot tell fails.

const HOURS_24_MS = 24 * 60 * 60 * 1000;

// What is being checked: the post as the model read it, one line each, the Source's setting, the Places, and the time.
export interface CheckContext {
  post: JudgedPost;
  source: PostSourceSettings;
  places: PlaceDto[];
  now: Date;
  // The starts of the post's sessions the rules read. An answer covers the whole post, those included.
  readStarts: Date[];
}

function postLines({ title, text }: JudgedPost): string[] {
  return [title, ...text.split('\n')].map((line) => normalised(line)).filter((line) => line !== '');
}

function allLines({ lines }: AnsweredSession): string[] {
  return quotedPieces([...lines.start, ...lines.end, ...lines.place, ...lines.name, ...lines.period]);
}

function linesInPost(session: AnsweredSession, lines: string[]): boolean {
  const { start, end, place, name } = session;
  const { lines: quoted } = session;
  const answersEach =
    (start === null || quoted.start.length > 0) &&
    (end === null || quoted.end.length > 0) &&
    (place === null || quoted.place.length > 0) &&
    (name === null || quoted.name.length > 0) &&
    periodQuoted(session);
  return answersEach && allLines(session).every((piece) => piece !== '' && lines.some((line) => line.includes(piece)));
}

function daysAmong(quotes: string[]): WrittenDay[] {
  return quotedPieces(quotes).flatMap((piece) => writtenDays(piece));
}

// The start's day is in its lines, and the end's in its own, or in the start's when it ends on the day it starts.
function dateAgrees(session: AnsweredSession, start: JudgedTime | null, end: JudgedTime | null, now: Date): boolean {
  if (start === null || (session.end !== null && end === null)) {
    return false;
  }
  const startDays = daysAmong(session.lines.start);
  if (!startDays.some((day) => isWrittenDay(day, start, now))) {
    return false;
  }
  if (end === null) {
    return true;
  }
  const endDays = daysAmong(session.lines.end);
  return isSameDay(end, start) || endDays.some((day) => isWrittenDay(day, end, now));
}

// A day written with a weekday has the weekday of the date the model gave. One without a weekday leaves nothing to
// compare.
function weekdayIn(quotes: string[], time: JudgedTime | null): boolean {
  return (
    time === null ||
    daysAmong(quotes)
      .filter(({ month, day }) => month === time.month && day === time.day)
      .every(({ weekday }) => weekday === null || weekday === time.weekday)
  );
}

function clockIn(quotes: string[], time: JudgedTime | null): boolean {
  const clock = time?.clock ?? null;
  return clock === null || quotedPieces(quotes).some((piece) => isWrittenClock(piece, clock));
}

// Reads the whole line a quote comes from and the short label above it, so that quoting only the dates of "신청 기간:
// 11/5 14:00" does not pass.
function notApplicationPeriod(session: AnsweredSession, lines: string[]): boolean {
  const pieces = quotedPieces([...session.lines.start, ...session.lines.end]);
  return lines.every(
    (line, index) => !pieces.some((piece) => piece !== '' && line.includes(piece)) || !isApplicationAt(lines, index),
  );
}

function startBeforeEnd(session: AnsweredSession, start: JudgedTime | null, end: JudgedTime | null): boolean {
  if (start === null || (session.end !== null && end === null)) {
    return false;
  }
  return end === null || start.at < end.at;
}

// A day alone is stored at 00:00 and would show as 00:00 on its card, and the site writes 00:00 where it has no time.
// An end given as a day alone would be stored at 00:00 of that day too. A period goes without a time of day, unless it
// is a placeholder span.
function hasTimeOfDay(
  session: AnsweredSession,
  start: JudgedTime | null,
  end: JudgedTime | null,
  lines: string[],
): boolean {
  if (session.period !== null) {
    return periodHasTime(session, start, end, lines);
  }
  const startClock = start?.clock ?? null;
  return startClock !== null && (startClock.hour !== 0 || startClock.minute !== 0) && end?.clock !== null;
}

// One quoted line holds both days of a session over a period, and they are two: read over one day, a day alone would show
// as 00:00 on its card, which hasTimeOfDay lets by only for a period.
function holdsBothDays({ lines }: AnsweredSession, start: JudgedTime, end: JudgedTime | null, now: Date): boolean {
  if (end === null || isSameDay(end, start)) {
    return false;
  }
  return quotedPieces([...lines.start, ...lines.end]).some((piece) => {
    const days = writtenDays(piece);
    return days.some((day) => isWrittenDay(day, start, now)) && days.some((day) => isWrittenDay(day, end, now));
  });
}

// Whether a session is over a period is the model's word, so a time line that runs on to another day must end on that
// day, whatever the model called it: "전시 기간: 11월 5일 ~ 11월 30일" is no sitting on 11-05.
function length(
  session: AnsweredSession,
  start: JudgedTime | null,
  end: JudgedTime | null,
  lines: string[],
  now: Date,
): boolean {
  if (start === null) {
    return false;
  }
  const endsAsWritten = enclosingLines([...session.lines.start, ...session.lines.end], lines)
    .flatMap((line) => rangesEndIn(line))
    .every(({ month, day }) => end?.month === month && end.day === day);
  if (!endsAsWritten) {
    return false;
  }
  return session.period === null
    ? end === null || end.at.getTime() - start.at.getTime() <= HOURS_24_MS
    : holdsBothDays(session, start, end, now);
}

function placeInLines({ place, lines }: AnsweredSession): boolean {
  if (place === null) {
    return false;
  }
  const written = normalised(place);
  return written !== '' && quotedPieces(lines.place).some((piece) => piece.includes(written));
}

// The one Place the session's place names. A place that does not say which campus is on the Source's campus default; a
// place that names another campus is still refused by namedPlace.
export function matchedPlace(
  place: string | null,
  { campusDefault }: PostSourceSettings,
  places: PlaceDto[],
): PlaceDto | null {
  return place === null ? null : namedPlace(normalised(place), places, campusDefault);
}

function checksOf(
  session: AnsweredSession,
  position: number,
  { announcesEvent, isNew, named }: { announcesEvent: boolean; isNew: boolean; named: PlaceDto | null },
  { post, now }: CheckContext,
): Record<JudgementCheck, boolean> {
  const lines = postLines(post);
  const start = session.start === null ? null : readJudgedTime(session.start);
  const end = session.end === null ? null : readJudgedTime(session.end);
  return {
    announcesEvent,
    linesInPost: linesInPost(session, lines),
    dateAgrees: dateAgrees(session, start, end, now),
    weekdayAgrees: weekdayIn(session.lines.start, start) && weekdayIn(session.lines.end, end),
    timeAgrees: clockIn(session.lines.start, start) && clockIn(session.lines.end, end),
    notApplicationPeriod: notApplicationPeriod(session, lines),
    startBeforeEnd: startBeforeEnd(session, start, end),
    hasTimeOfDay: hasTimeOfDay(session, start, end, lines),
    length: length(session, start, end, lines, now),
    placeInLines: placeInLines(session),
    // The model may quote only "301동 117호" from "장소: 연건캠퍼스 301동 117호".
    placeMatches: named !== null && !enclosingLines(session.lines.place, lines).some((line) => isElsewhere(line)),
    newSession: isNew,
    timesConsistent: timesConsistent(
      sessionNumber(quotedPieces(session.lines.start), position, lines),
      start,
      end,
      lines,
      now,
    ),
    nameInLines: nameInLines(session, post.title),
    periodInLines: periodInLines(
      session.period,
      enclosingLines([...session.lines.period, ...session.lines.start, ...session.lines.end], lines),
      now,
    ),
  };
}

// The sessions of an answer with each check. A session is not new when the rules read its start, or when the answer
// already gave its start and place.
// A passing session over a period becomes one session for each day it is held (`period-days.ts`).
export function checkedSessions({ announcesEvent, sessions }: JudgementAnswer, context: CheckContext): JudgedSession[] {
  const seen = new Set<string>();
  const checked = sessions.map((session, position): JudgedSession => {
    const at = session.start === null ? null : (readJudgedTime(session.start)?.at ?? null);
    const key = `${at?.toISOString() ?? session.start}|${normalised(session.place ?? '')}`;
    const isNew = !seen.has(key) && !context.readStarts.some((read) => read.getTime() === at?.getTime());
    seen.add(key);
    const named = matchedPlace(session.place, context.source, context.places);
    const passes = checksOf(session, position, { announcesEvent, isNew, named }, context);
    const results = JUDGEMENT_CHECKS.map((name) => ({ name, passed: passes[name] }));
    return {
      ...session,
      overPeriod: session.period !== null,
      placeId: named?.id ?? null,
      checks: results,
      passed: results.every(({ passed }) => passed),
      globalEventId: null,
    };
  });
  const isNew = (start: string): boolean =>
    !context.readStarts.some((read) => read.getTime() === readJudgedTime(start)?.at.getTime());
  return checked.flatMap((session) => openDays(session, isNew));
}

// Whether a Draft is the one the worker read this session into: it has the session's start, or its day alone.
function isDraftOf({ startsAt }: PlacedDraft, { start }: JudgedSession): boolean {
  const time = start === null ? null : readJudgedTime(start);
  if (time === null || startsAt === null) {
    return false;
  }
  const day = readJudgedTime(`${start?.slice(0, 10)}`)?.at.getTime();
  return startsAt.getTime() === time.at.getTime() || startsAt.getTime() === day;
}

interface PlacedDraft {
  id: string;
  startsAt: Date | null;
}

// Where each passing session goes, given the post's Drafts in session order, null being a new event: the Draft the worker
// read it into, else the post's only Draft, whose start may be only the header's date, else a Draft without a start. A
// Draft of several with another start keeps what the worker read. A Draft stays for the failing sessions: their own, or
// any other left, which placeFailing then gives out. A session that is not new is no session left to look at.
export function placedSessions(sessions: JudgedSession[], drafts: PlacedDraft[]): Map<JudgedSession, string | null> {
  const passing = sessions.filter(({ passed }) => passed);
  const failing = sessions.filter(
    ({ passed, checks }) => !passed && checks.some(({ name, passed: ok }) => name === 'newSession' && ok),
  );
  const placed = new Map<JudgedSession, string | null>();
  const taken = new Set<string>();
  for (const session of passing) {
    const own = drafts.find((draft) => !taken.has(draft.id) && isDraftOf(draft, session));
    if (own !== undefined) {
      taken.add(own.id);
      placed.set(session, own.id);
    }
  }
  // Every Draft went to a passing session, and a failing one needs one left: the last of them becomes a new event.
  const last = [...placed.entries()].at(-1);
  if (failing.length > 0 && taken.size === drafts.length && last !== undefined) {
    placed.delete(last[0]);
    taken.delete(last[1] ?? '');
  }
  const free = drafts.filter(({ id }) => !taken.has(id));
  const unclaimed = free.filter((draft) => !failing.some((session) => isDraftOf(draft, session)));
  const spare = drafts.length === 1 ? [...unclaimed] : unclaimed.filter(({ startsAt }) => startsAt === null);
  // No other Draft is left to stay for the failing sessions.
  if (failing.length > 0 && free.length === spare.length) {
    spare.pop();
  }
  for (const session of passing) {
    if (!placed.has(session)) {
      placed.set(session, spare.shift()?.id ?? null);
    }
  }
  placeFailing(failing, drafts, placed);
  return placed;
}

// A failing session that is compared or fills a Draft takes one the same way from those left, or a new one, so that one
// stays for those that settle nothing.
function placeFailing(
  failing: JudgedSession[],
  drafts: PlacedDraft[],
  placed: Map<JudgedSession, string | null>,
): void {
  const settling = failing.filter(({ checks }) => verdictOf(checks).comparable || verdictOf(checks).draftable);
  const used = new Set(placed.values());
  const left = drafts.filter(({ id }) => !used.has(id));
  const staysFor = failing.length - settling.length;
  for (const session of settling) {
    const draft =
      left.find((each) => isDraftOf(each, session)) ??
      (drafts.length === 1 ? left[0] : left.find(({ startsAt }) => startsAt === null));
    if (draft === undefined || (staysFor > 0 && left.length === 1)) {
      placed.set(session, null);
    } else {
      left.splice(left.indexOf(draft), 1);
      placed.set(session, draft.id);
    }
  }
}
