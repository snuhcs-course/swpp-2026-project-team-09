/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type Prisma, SessionAttachment } from '../generated/prisma/client.js';
import { type PlaceDto } from '../places/dto/place.dto.js';
import { type JudgedSession } from './judgement-answer.js';
import { type PostWithOwnSessions } from './judgements.service.js';
import { publishedValues } from './draft-values.js';
import { createDraft } from './session-settling.js';

// With automatic publication off, a passing session stays in a Draft of the post. Should attaching the others have
// taken every Draft, the session gets one, or nothing would be left of it.
export async function keepLeftSessions(
  tx: Prisma.TransactionClient,
  post: PostWithOwnSessions,
  written: JudgedSession[],
  places: Map<string, PlaceDto>,
  first: number,
): Promise<void> {
  const own = await tx.sourcePostSession.count({ where: { sourcePostId: post.id, attachedBy: SessionAttachment.own } });
  let number = first;
  for (const [index, session] of written.entries()) {
    const place = places.get(session.placeId ?? '');
    if (own === 0 && session.passed && session.globalEventId === null && place !== undefined) {
      // oxlint-disable-next-line no-await-in-loop -- one transaction runs one statement at a time
      const globalEventId = await createDraft(tx, post, number, publishedValues(session, place));
      written[index] = { ...session, globalEventId };
      number += 1;
    }
  }
}
