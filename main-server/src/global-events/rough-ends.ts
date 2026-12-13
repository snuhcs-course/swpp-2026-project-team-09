/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type JudgedSession } from './judgement-answer.js';
import { isWrittenClock, readJudgedTime } from './judgement-time.js';
import { type JudgedPost } from './judgement-post.js';
import { enclosingLines, normalised } from './quoted-lines.js';
import { withoutApproximateTimes } from './times-consistent.js';

// An end the post writes only roughly, "오후 1시경 종료 예정", is not published: the session keeps its start and has no
// end, as a post that gives none (P05-132). An end also written exactly stays.
export function roughEndDropped(session: JudgedSession, { title, text }: JudgedPost): JudgedSession {
  const end = session.end === null ? null : readJudgedTime(session.end);
  if (end?.clock === null || end === null || session.period !== null) {
    return session;
  }
  const lines = enclosingLines(
    session.lines.end,
    [title, ...text.split('\n')].map((line) => normalised(line)),
  );
  const { clock } = end;
  const exact = lines.some((line) => isWrittenClock(withoutApproximateTimes(line), clock));
  const rough = lines.some((line) => isWrittenClock(line, clock));
  return rough && !exact ? { ...session, end: null } : session;
}
