/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { GlobalEventState, type Prisma, SessionAttachment } from '../generated/prisma/client.js';
import { isReadByJudgement, WITH_READERS } from './judged-drafts.js';
import { type CandidateEvent } from './same-event-choice.js';
import { attachSession, ownDraftOf, startsDiffer } from './same-event.js';

const A_DAY = 24 * 60 * 60 * 1000;

// A Draft's own session whose post has been through the step.
const STEPPED = { attachedBy: SessionAttachment.own, sourcePost: { stepFinishedAt: { not: null } } } as const;

// A session read over a period of days, "11. 4.~11. 5.", meets the events of its days, up to a week (P05-146).
const LONGEST_PERIOD = 7 * A_DAY;

// The starts a candidate may have: within a day of the session's start, or of its end when it ends on a later day.
export function candidateWindow(startsAt: Date, endsAt: Date | null): { gte: Date; lte: Date } {
  const start = startsAt.getTime();
  const end = endsAt === null ? start : Math.min(Math.max(endsAt.getTime(), start), start + LONGEST_PERIOD);
  return { gte: new Date(start - A_DAY), lte: new Date(end + A_DAY) };
}

// The events a session may be the same as: those of any Source starting within one day, but for its post's own, in any
// state since a cancelled or discarded event must not come back through another post. A Draft must have a time someone
// read, or its start may be only an application period and attaching to it could hide the post for good: one an
// Administrator made, one the rules read, or one a Judgement read and the checks let it compare though its place named no
// Place (P05-141), each of a post that has been through the step, so that of two new posts the first stays and the
// second comes to it.
export async function sameEventCandidates(
  tx: Prisma.TransactionClient,
  startsAt: Date,
  sourcePostId: string,
  endsAt: Date | null = null,
): Promise<CandidateEvent[]> {
  const found = await tx.globalEvent.findMany({
    where: {
      startsAt: candidateWindow(startsAt, endsAt),
      sessions: { none: { sourcePostId, attachedBy: SessionAttachment.own } },
      OR: [
        { state: { not: GlobalEventState.draft } },
        { sessions: { none: {} } },
        { sessions: { some: { ...STEPPED, readByRules: true } } },
        { sessions: { some: { ...STEPPED, readByRules: false, heldFor: null } } },
      ],
    },
    orderBy: { id: 'asc' },
    select: { id: true, title: true, description: true, startsAt: true, place: true, state: true, ...WITH_READERS },
  });
  return found.flatMap(({ startsAt: start, sessions, ...candidate }) => {
    const isRead = candidate.state !== GlobalEventState.draft || sessions.length === 0;
    const byRules = sessions.some(({ readByRules }) => readByRules);
    const byJudgement = !isRead && !byRules && isReadByJudgement({ id: candidate.id, sessions });
    if (start === null || !(isRead || byRules || byJudgement)) {
      return [];
    }
    return [{ ...candidate, startsAt: start, ...(byJudgement ? { readByJudgement: true } : {}) }];
  });
}

// Moves a Draft a Judgement read, with what is attached to it, to the event a later session of the same event was just
// published as (P05-141). One an Administrator has changed meanwhile, or that has gone, stays as it is.
export async function adoptDraft(
  tx: Prisma.TransactionClient,
  draftId: string,
  globalEventId: string,
  reason: string | null,
  attachedBy: SessionAttachment,
): Promise<void> {
  const draft = await tx.globalEvent.findUnique({
    where: { id: draftId },
    include: { sessions: { where: { attachedBy: SessionAttachment.own }, include: { globalEvent: true } } },
  });
  const [own] = draft?.sessions ?? [];
  if (draft === null || own === undefined || draft.state !== GlobalEventState.draft || draft.version !== 1) {
    return;
  }
  const event = await tx.globalEvent.findUniqueOrThrow({ where: { id: globalEventId } });
  if (draft.startsAt !== null && event.startsAt !== null && startsDiffer(draft.startsAt, event.startsAt)) {
    await tx.globalEvent.update({ where: { id: globalEventId }, data: { needsAdministrator: true } });
  }
  await attachSession(tx, own, globalEventId, reason, ownDraftOf(draft), attachedBy);
}
