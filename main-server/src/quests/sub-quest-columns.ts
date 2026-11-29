/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type Prisma } from '../generated/prisma/client.js';
import { type SubQuestContentDto } from './dto/quest-requests.dto.js';
import { type SubQuestColumns } from './quests.service.js';
import { type StoredTimes, writtenEnd } from './step-end.js';
import { notFound } from './refusals.js';

// What a Sub Quest a Holder writes stores, over the times it had when it is an edit. Refuses a Place that is not in the
// list.
export async function columnsOf(
  { title, startsAt, endsAt, place }: SubQuestContentDto,
  tx: Prisma.TransactionClient,
  stored?: StoredTimes,
): Promise<SubQuestColumns> {
  const point = place !== null && 'latitude' in place ? place : null;
  const placeId = place !== null && 'placeId' in place ? place.placeId : null;
  if (placeId !== null && (await tx.place.findUnique({ where: { id: placeId } })) === null) {
    throw notFound('PLACE_NOT_FOUND', 'No such Place is in the list.');
  }
  return {
    title,
    startsAt: startsAt === null ? null : new Date(startsAt),
    endsAt: writtenEnd(
      startsAt === null ? null : new Date(startsAt),
      endsAt === undefined || endsAt === null ? endsAt : new Date(endsAt),
      stored,
    ),
    placeId,
    latitude: point?.latitude ?? null,
    longitude: point?.longitude ?? null,
    placeLabel: place !== null && 'label' in place ? place.label : null,
  };
}

// The columns of a Quest's steps, read one by one in the transaction, in their order (P06 ticket 82): the list, or the
// single step an app before it sends.
export async function columnsInOrder(
  steps: readonly SubQuestContentDto[] | SubQuestContentDto | undefined,
  tx: Prisma.TransactionClient,
): Promise<SubQuestColumns[]> {
  const columns: SubQuestColumns[] = [];
  for (const step of steps === undefined ? [] : [steps].flat()) {
    // oxlint-disable-next-line no-await-in-loop -- each step's place is read in the transaction, in order
    columns.push(await columnsOf(step, tx));
  }
  return columns;
}
