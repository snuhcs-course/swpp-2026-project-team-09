/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type JudgementAnswer, renamedAnswer } from '../../src/global-events/judgement-answer.js';

// Saved Judgements of the shapes before P05-128, read as an answer of today: `announcesEvent` for `isEvent`, and a flag
// `overPeriod` with no names and no period, read as a period held every day at no stated hours, which is all it said.

interface OldSession {
  start: string | null;
  end: string | null;
  place: string | null;
  overPeriod: boolean;
  lines: { start: string[]; end: string[]; place: string[] };
}

type AnySession = JudgementAnswer['sessions'][number] | OldSession;

function isOld(session: AnySession): session is OldSession {
  return 'overPeriod' in session;
}

function newSession(session: AnySession): JudgementAnswer['sessions'][number] {
  if (!isOld(session)) {
    return session;
  }
  const { start, end, place, overPeriod, lines } = session;
  return {
    start,
    end,
    place,
    name: null,
    period: overPeriod ? { weekdays: null, hours: { start: null, end: null }, except: [] } : null,
    lines: { start: lines.start, end: lines.end, place: lines.place, name: [], period: [] },
  };
}

// For a saved run's raw JSON, before the schema reads it.
export function savedAnswerRead(answer: unknown): unknown {
  const renamed = renamedAnswer(answer);
  if (typeof renamed !== 'object' || renamed === null || !('sessions' in renamed) || !Array.isArray(renamed.sessions)) {
    return renamed;
  }
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the sessions of a saved answer, of either shape
  const sessions = renamed.sessions as AnySession[];
  return { ...renamed, sessions: sessions.map((session) => newSession(session)) };
}

export function inNewShape(answer: JudgementAnswer | null): JudgementAnswer | null {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the same answer, in today's shape
  return answer === null ? null : (savedAnswerRead(answer) as JudgementAnswer);
}
