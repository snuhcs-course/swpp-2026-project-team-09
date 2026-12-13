/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type Prisma, SessionAttachment } from '../generated/prisma/client.js';
import { storedSessions } from './judgement-answer.js';
import { verdictOf } from './session-verdict.js';

// A Draft whose time a Judgement read (P05-141, P05-142): the same-event step takes it as one whose time someone read.

export const WITH_READERS = {
  sessions: {
    where: { attachedBy: SessionAttachment.own },
    select: { readByRules: true, sourcePost: { select: { judgement: { select: { sessions: true } } } } },
  },
} satisfies Prisma.GlobalEventSelect;

type ReadEvent = Prisma.GlobalEventGetPayload<{ select: typeof WITH_READERS }> & { id: string };

// Whether the post's Judgement read the Draft's time, and the checks let it be compared (ADR 0014) though not published.
export function isReadByJudgement({ id, sessions }: ReadEvent): boolean {
  return sessions.some(
    ({ readByRules, sourcePost }) =>
      !readByRules &&
      storedSessions(sourcePost.judgement?.sessions ?? null).some(
        (session) => session.globalEventId === id && verdictOf(session.checks).comparable,
      ),
  );
}
