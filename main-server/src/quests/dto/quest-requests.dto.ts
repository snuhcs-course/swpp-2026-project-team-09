/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-04  Opus 5.5   prompted by fyoon46
 * 2026-10-05  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-09  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-18  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-22  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by TaeHyun79
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { z } from 'zod';
import { JoinPolicy, QuestBoard } from '../../generated/prisma/client.js';
import { endOfStartsDay } from '../step-end.js';

export const titleSchema = z.string().trim().min(1).max(50);

const capacitySchema = z.int().min(1).max(8);

// An Open or an Approval Quest recruits someone besides its Leader; a Closed one may be the Leader's alone.
export function fitsJoinPolicy(capacity: number, joinPolicy: JoinPolicy): boolean {
  return joinPolicy === JoinPolicy.closed || capacity >= 2;
}

// The recruiting post. Empty is none.
export const descriptionSchema = z.string().trim().max(200);

// Left out, the title is the Global Event's.
// `takenAlone` attends it alone, a Quest for one that is no 파티 (P06 ticket 190).
export const attendSchema = z.strictObject({
  globalEventId: z.uuid(),
  title: titleSchema.optional(),
  takenAlone: z.boolean().optional(),
});

export type AttendDto = z.infer<typeof attendSchema>;

const labelSchema = z.string().trim().min(1).max(50);

export const placeSchema = z.union([
  z.strictObject({ placeId: z.uuid() }),
  // A point on the map, with the label the app showed for it.
  z.strictObject({
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
    label: labelSchema,
  }),
]);

// A Sub Quest's place may also be words alone, which name no Place and have no point, such as 서울대입구역.
const subQuestPlaceSchema = z.union([...placeSchema.options, z.strictObject({ label: labelSchema })]);

// A time as the schema reads it, or null for one that is no time, which `z.iso.datetime` refuses on its own: the
// refines still run then, and must not throw.
const timeOf = (time: string | null): Date | null => {
  const at = time === null ? null : new Date(time);
  return at === null || Number.isNaN(at.getTime()) ? null : at;
};

// `endsAt` left out stays undefined, apart from a null sent on purpose: only one left out is filled (`writtenEnd`).
const subQuestFieldsSchema = z.strictObject({
  title: titleSchema,
  startsAt: z.iso.datetime({ offset: true }).nullable().default(null),
  endsAt: z.iso.datetime({ offset: true }).nullable().optional(),
  place: subQuestPlaceSchema.nullable().default(null),
});

type SubQuestFields = z.infer<typeof subQuestFieldsSchema>;

const endsAfterStart = ({ startsAt, endsAt = null }: SubQuestFields): boolean =>
  startsAt === null || endsAt === null || new Date(endsAt) > new Date(startsAt);

const AFTER_START = { path: ['endsAt'], message: 'The end must be after the start' };

// A step as it was shown before P06 ticket 86, by the rules of then: a Proposal's change sent back with the messages is
// read by these, so that a change shown before the release refuses no conversation.
export const shownSubQuestSchema = subQuestFieldsSchema.refine(endsAfterStart, AFTER_START);

// What a Holder writes when adding or editing a Sub Quest. Left out is the same as null, but for `endsAt`. A step with a start has an end
// on the start's day in Korea, after it (P06 ticket 86): a start alone, as the app before it sends, gets one where it is
// written (`writtenEnd`). An end with no start is refused, not dropped: no app sends one, and one that did would lose
// the time it showed without a word.
export const subQuestContentSchema = subQuestFieldsSchema
  .refine(({ startsAt, endsAt = null }) => startsAt !== null || endsAt === null, {
    path: ['endsAt'],
    message: 'An end needs a start',
  })
  .refine(endsAfterStart, AFTER_START)
  .refine(
    ({ startsAt, endsAt = null }) => {
      const start = timeOf(startsAt);
      return start === null || endsAt === null || new Date(endsAt) <= endOfStartsDay(start);
    },
    { path: ['endsAt'], message: "The end must be on the start's day in Korea" },
  );

export type SubQuestContentDto = z.infer<typeof subQuestContentSchema>;

// The most steps a Quest is made with at once.
const MAX_STEPS = 20;

// A Quest of the User's own, without a Global Event. Left out, the capacity is 4, the Join Policy Closed and the
// description empty. An Open or an Approval Quest is posted on a board and holds two or more, and a Closed one is on
// none. `takenAlone` makes it a Quest of one's own with nobody in it, a to-do of the User's (P05 ticket 87): Closed, on
// no board, for one. The Assistant's Proposal runs this schema too, and gives the model these messages as they are.
// Its steps come as `subQuests`, one or more in their order (P06 ticket 82), or as the single `subQuest` the app sent
// before it, which the Assistant's Proposal still gives.
export const makeQuestSchema = z
  .strictObject({
    title: titleSchema,
    subQuest: subQuestContentSchema.optional(),
    subQuests: z.array(subQuestContentSchema).min(1).max(MAX_STEPS).optional(),
    capacity: capacitySchema.optional(),
    joinPolicy: z.enum(JoinPolicy).optional(),
    board: z.enum(QuestBoard).optional(),
    description: descriptionSchema.optional(),
    takenAlone: z.boolean().optional(),
  })
  .refine(({ subQuest, subQuests }) => (subQuest === undefined) !== (subQuests === undefined), {
    path: ['subQuests'],
    message: 'A Quest is made with `subQuests`, or with one `subQuest`, but not with both',
  })
  .refine(({ takenAlone, joinPolicy = JoinPolicy.closed }) => takenAlone !== true || joinPolicy === JoinPolicy.closed, {
    path: ['board'],
    message: 'A Quest taken alone is Closed and on no board',
  })
  .refine(({ takenAlone, capacity }) => takenAlone !== true || capacity === undefined || capacity === 1, {
    path: ['capacity'],
    message: 'A Quest taken alone has a capacity of 1',
  })
  .refine(({ joinPolicy = JoinPolicy.closed, board }) => (board === undefined) === (joinPolicy === JoinPolicy.closed), {
    path: ['board'],
    message: 'An Open or an Approval Quest has a board, and a Closed Quest none',
  })
  .refine(
    ({ joinPolicy = JoinPolicy.closed, capacity }) => capacity === undefined || fitsJoinPolicy(capacity, joinPolicy),
    {
      path: ['capacity'],
      message: 'An Open or an Approval Quest has a capacity of 2 or more, and a Closed Quest 1 or more',
    },
  );

export type MakeQuestDto = z.infer<typeof makeQuestSchema>;

// The Leader's settings. A field left out stays as it is.
export const updateQuestSchema = z.strictObject({
  title: titleSchema.optional(),
  capacity: capacitySchema.optional(),
  joinPolicy: z.enum(JoinPolicy).optional(),
  board: z.enum(QuestBoard).optional(),
  description: descriptionSchema.optional(),
});

export type UpdateQuestDto = z.infer<typeof updateQuestSchema>;

const HOLDER_NOTE_MAX = 40;

// One line, counted by code point as the migration's check counts, where z.max() counts an emoji as two.
export const holderNoteSchema = z.strictObject({
  holderNote: z
    .string()
    .transform((text) => text.replaceAll(/[\s\p{Cc}]+/gu, ' ').trim())
    .refine((text) => Array.from(text).length <= HOLDER_NOTE_MAX, 'At most 40 characters'),
});

export type HolderNoteBody = z.infer<typeof holderNoteSchema>;

// A Holder of the Quest, or a Friend of the Leader, by their User id.
export const userIdSchema = z.strictObject({ userId: z.uuid() });

export type UserIdDto = z.infer<typeof userIdSchema>;
