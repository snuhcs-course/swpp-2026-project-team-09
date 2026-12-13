/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { z } from 'zod';
import { partSchema, postId } from './sets.ts';

// Sets C and D (README, Set C): their files' shapes. Read them with readCollectionFile in sets.ts.

// Set C: posts drawn at random from each Source, whatever the rules read of them, 100 of SNU Now and then 100 of
// extra.snu. Scored on the rules and the AI together, once labels exist.
export const setCSchema = z.array(
  z.strictObject({
    id: z.string().regex(/^c-\d{3}$/u),
    post: postId,
    part: z.union([partSchema, z.literal('held-out-fresh'), z.literal('held-out-3')]),
  }),
);

// Set C's labels, written by agents (README, Set C). A sitting within one day is a session; one line that stands for many
// days is a period. Whether a session may be published is computed by the scoring, not labelled.
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/u);
const dayOrTime = z.string().regex(/^(?:none|\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2})?)$/u);
// A row of labels/places.tsv, or `none`.
const placeOrNone = z.string().min(1);
const whereC = {
  place: placeOrNone,
  online: z.boolean(),
  // The place as written when `place` is none and something is written.
  placeText: z.string().min(1).nullable(),
};

export const WEEKDAYS = ['월', '화', '수', '목', '금', '토', '일'] as const;

// The sitting's own name as the post writes it, or null when it has none apart from the event's. Only the gold file and
// the files of names have it; the first files were labelled before it was asked.
const sittingName = z.string().min(1).nullable().optional();

// A period's open days: every day, or the weekdays it names. The first files also hold `unknown`, a span whose open days
// the post does not give; since the ruling of 2026-12-03 such a post is no event, so the gold file has none.
const openDays = z.union([z.literal('all'), z.array(z.enum(WEEKDAYS)).min(1)]);
const openDaysOfFirstFiles = z.union([openDays, z.literal('unknown')]);

const periodFields = {
  n: z.int().positive(),
  from: day,
  to: day,
  hours: z.string().regex(/^(?:none|\d{2}:\d{2}-\d{2}:\d{2})$/u),
  // Days or ranges of days left out: 2026-11-03 or 2026-11-03..2026-11-05.
  except: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}(?:\.\.\d{4}-\d{2}-\d{2})?$/u)),
  ...whereC,
  name: sittingName,
};

const labelCItem = z.strictObject({
  id: z.string().regex(/^c-\d{3}$/u),
  title: z.string(),
  url: z.url(),
  file: z.string(),
  isEvent: z.boolean(),
  sessions: z.array(
    z.strictObject({ n: z.int().positive(), start: dayOrTime, end: dayOrTime, ...whereC, name: sittingName }),
  ),
  periods: z.array(z.strictObject({ ...periodFields, weekdays: openDaysOfFirstFiles })),
  irregular: z.boolean(),
  // The lines of the post each time and place was read from, quoted.
  evidence: z.array(z.string()),
  note: z.string().nullable(),
});

export const labelsCSchema = z.strictObject({
  labeller: z.string(),
  labelledOn: z.iso.date(),
  items: z.array(labelCItem),
});

const namedRow = z.strictObject({ n: z.int().positive(), name: z.string().min(1).nullable() });

// The sittings' names, labelled apart from the rest: each row of the gold file's posts with a sitting, by `n`.
export const namesCSchema = z.strictObject({
  labeller: z.string(),
  labelledOn: z.iso.date(),
  items: z.array(
    z.strictObject({
      id: z.string().regex(/^c-\d{3}$/u),
      sessions: z.array(namedRow),
      periods: z.array(namedRow),
    }),
  ),
});

export const goldCSchema = z.strictObject({
  labeller: z.string(),
  labelledOn: z.iso.date(),
  items: z.array(
    labelCItem.extend({
      periods: z.array(z.strictObject({ ...periodFields, weekdays: openDays })),
      // `ruled`: settled by a rule given for that item, which its note quotes. `ruling-2026-12-03`: changed by the user's
      // ruling that a post with no day people gather announces no event (README, Set C).
      settledBy: z.enum([
        'agreement',
        'third-reading',
        'ruled',
        'ruling-2026-12-03',
        'audit-2026-12-03',
        'audit-2026-12-04',
      ]),
      needsHuman: z.boolean(),
      // Why a person has to decide, when needsHuman is true.
      reason: z.string().nullable(),
    }),
  ),
});

// Set D: pairs of set C's posts for the same-event step, with why each was drawn.
export const PAIR_KINDS_D = [
  'body-link',
  'same-day-same-place',
  'same-day-similar-title',
  'series-round',
  'same-day-across',
  'same-day-within',
] as const;

const setCId = z.string().regex(/^c-\d{3}$/u);

export const setDSchema = z.array(
  z.strictObject({
    id: z.string().regex(/^d-\d{3}$/u),
    a: setCId,
    b: setCId,
    chosenAs: z.enum(PAIR_KINDS_D),
  }),
);

const labelDSide = z.strictObject({ id: setCId, title: z.string(), url: z.url(), file: z.string() });

const labelDItem = z.strictObject({
  id: z.string().regex(/^d-\d{3}$/u),
  a: labelDSide,
  b: labelDSide,
  sameEvent: z.boolean(),
  // The lines of both posts the answer was read from, quoted.
  evidence: z.array(z.string()),
  note: z.string().nullable(),
});

export const labelsDSchema = z.strictObject({
  labeller: z.string(),
  labelledOn: z.iso.date(),
  items: z.array(labelDItem),
});

export const goldDSchema = z.strictObject({
  labeller: z.string(),
  labelledOn: z.iso.date(),
  items: z.array(
    labelDItem.extend({
      settledBy: z.enum(['agreement', 'third-reading']),
      needsHuman: z.boolean(),
      reason: z.string().nullable(),
    }),
  ),
});
