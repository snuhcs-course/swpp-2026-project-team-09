/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type GlobalEvent, GlobalEventState, type Prisma, SessionAttachment } from '../generated/prisma/client.js';
import { storedSessions } from './judgement-answer.js';
import { sittingTitles } from './sitting-titles.js';

export interface OwnSitting {
  name: string | null;
  globalEvent: Pick<GlobalEvent, 'id' | 'title' | 'startsAt' | 'state' | 'version' | 'publishedAt'>;
}

// An event whose title may still change: a Draft nobody has edited, or one this step published, which nobody has seen.
function mayRetitle({ state, version, publishedAt }: OwnSitting['globalEvent'], since: Date): boolean {
  if (version !== 1) {
    return false;
  }
  return (
    state === GlobalEventState.draft ||
    (state === GlobalEventState.published && publishedAt !== null && publishedAt >= since)
  );
}

// The titles to write, by event, once a Judgement may have added sittings to the post: every own sitting counts, and
// only those that may still change are written.
export function retitled(postTitle: string, sittings: OwnSitting[], since: Date): Map<string, string> {
  const titles = sittingTitles(
    postTitle,
    sittings.map(({ name, globalEvent }) => ({ name, start: globalEvent.startsAt })),
  );
  const changed = new Map<string, string>();
  for (const [index, { globalEvent }] of sittings.entries()) {
    const title = titles[index];
    if (title !== undefined && title !== globalEvent.title && mayRetitle(globalEvent, since)) {
      changed.set(globalEvent.id, title);
    }
  }
  return changed;
}

// Gives the post's own events the titles of the post's sittings as they now stand. A session without a name of its own
// on the Source takes the one its Judgement read. A post stored before its title was kept is left as it is.
export async function retitleOwnEvents(tx: Prisma.TransactionClient, sourcePostId: string, since: Date): Promise<void> {
  const { title, sessions, judgement } = await tx.sourcePost.findUniqueOrThrow({
    where: { id: sourcePostId },
    select: {
      title: true,
      judgement: { select: { sessions: true } },
      sessions: {
        where: { attachedBy: SessionAttachment.own },
        orderBy: { number: 'asc' },
        select: {
          name: true,
          globalEvent: {
            select: { id: true, title: true, startsAt: true, state: true, version: true, publishedAt: true },
          },
        },
      },
    },
  });
  if (title === null) {
    return;
  }
  const judged = new Map(
    storedSessions(judgement?.sessions ?? null).map(({ globalEventId, name }) => [globalEventId, name]),
  );
  const named = sessions.map(({ name, globalEvent }) => ({
    globalEvent,
    name: name ?? judged.get(globalEvent.id) ?? null,
  }));
  for (const [id, changed] of retitled(title, named, since)) {
    // oxlint-disable-next-line no-await-in-loop -- one transaction runs one statement at a time
    await tx.globalEvent.updateMany({ where: { id, version: 1 }, data: { title: changed } });
  }
}
