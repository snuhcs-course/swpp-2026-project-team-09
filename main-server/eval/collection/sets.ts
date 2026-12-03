/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-31  Opus 5.5   prompted by Jaehyun0320
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { z } from 'zod';

// The fixed sets of evaluations A and B (P05 ticket 01), read from the files beside this one. See README.md there. What
// a set file says of an item is why it was chosen, not its answer: the answers are in the label files, which people
// fill in by reading the post. A null in a label file is a blank nobody has filled in yet.

export const COLLECTION_DIRECTORY = new URL('./', import.meta.url);

const partSchema = z.enum(['development', 'held-out']);

const postId = z.string().regex(/^(?:snu-\d+|extra-PGM\d+)$/u);

export const postsSchema = z.array(
  z.strictObject({
    post: postId,
    source: z.enum(['snu_events', 'extra_snu']),
    key: z.string().min(1),
    url: z.url(),
    fetchedAt: z.iso.datetime(),
  }),
);

export const POST_TAGS = [
  'no-event',
  'application-period-only',
  'image-only',
  'multi-session',
  'year-left-out',
  'building-number-alone',
  'over-a-period',
  'elsewhere',
  'online',
] as const;

export const setASchema = z.array(
  z.strictObject({
    id: z.string().regex(/^a-\d{3}$/u),
    post: postId,
    part: partSchema,
    tags: z.array(z.enum(POST_TAGS)),
  }),
);

// Set C: posts drawn at random from each Source, whatever the rules read of them, 100 of SNU Now and then 100 of
// extra.snu. Scored on the rules and the AI together, once labels exist.
export const setCSchema = z.array(
  z.strictObject({
    id: z.string().regex(/^c-\d{3}$/u),
    post: postId,
    part: partSchema,
  }),
);

export const POSITIVE_KINDS = ['body-link', 'different-title', 'many-to-one'] as const;
export const HARD_NEGATIVE_KINDS = ['in-person-or-online', 'another-round', 'same-time-another-event'] as const;

// One side of a pair: a post, and the session it is about when the post has several and the pair is about one of them.
const sideSchema = z.strictObject({ post: postId, session: z.int().positive().nullable() });

export const setBSchema = z.array(
  z.strictObject({
    id: z.string().regex(/^b-\d{3}$/u),
    a: sideSchema,
    b: sideSchema,
    part: partSchema,
    chosenAs: z.enum([...POSITIVE_KINDS, ...HARD_NEGATIVE_KINDS]),
    trap: z.boolean().default(false),
  }),
);

// A day, or a day and a minute, in Seoul's time, or `none` when the post gives none.
const timeLabel = z
  .string()
  .regex(/^(?:none|\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2})?)$/u)
  .nullable();

const labelledBy = {
  labeller: z.string().nullable(),
  labelledOn: z.iso.date().nullable(),
};

export const labelsASchema = z.strictObject({
  ...labelledBy,
  items: z.array(
    z.strictObject({
      id: z.string(),
      title: z.string(),
      url: z.url(),
      file: z.string(),
      announcesEvent: z.boolean().nullable(),
      sessions: z.array(
        z.strictObject({
          n: z.int().positive(),
          start: timeLabel,
          end: timeLabel,
          // A row of labels/places.tsv, or `none` when the post names no Place.
          place: z.string().min(1).nullable(),
          overPeriod: z.boolean().nullable(),
          mayPublish: z.boolean().nullable(),
        }),
      ),
      note: z.string().nullable(),
    }),
  ),
});

const labelSideSchema = z.strictObject({
  title: z.string(),
  url: z.url(),
  file: z.string(),
  session: z.int().positive().nullable(),
});

export const labelsBSchema = z.strictObject({
  ...labelledBy,
  items: z.array(
    z.strictObject({
      id: z.string(),
      a: labelSideSchema,
      b: labelSideSchema,
      sameEvent: z.boolean().nullable(),
      note: z.string().nullable(),
    }),
  ),
});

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

const labelCItem = z.strictObject({
  id: z.string().regex(/^c-\d{3}$/u),
  title: z.string(),
  url: z.url(),
  file: z.string(),
  announcesEvent: z.boolean(),
  sessions: z.array(z.strictObject({ n: z.int().positive(), start: dayOrTime, end: dayOrTime, ...whereC })),
  periods: z.array(
    z.strictObject({
      n: z.int().positive(),
      from: day,
      to: day,
      weekdays: z.union([z.enum(['all', 'unknown']), z.array(z.enum(WEEKDAYS)).min(1)]),
      hours: z.string().regex(/^(?:none|\d{2}:\d{2}-\d{2}:\d{2})$/u),
      // Days or ranges of days left out: 2026-11-03 or 2026-11-03..2026-11-05.
      except: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}(?:\.\.\d{4}-\d{2}-\d{2})?$/u)),
      ...whereC,
    }),
  ),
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

export const goldCSchema = z.strictObject({
  labeller: z.string(),
  labelledOn: z.iso.date(),
  items: z.array(
    labelCItem.extend({
      // `ruled`: settled by a rule given for that item, which its note quotes.
      settledBy: z.enum(['agreement', 'third-reading', 'ruled']),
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

const comparatorSchema = z.enum(['>=', '<=', '=']);

export const thresholdsSchema = z.strictObject({
  sets: z.strictObject({ a: z.string(), b: z.string() }),
  naive: z.strictObject({ a: z.string().min(1), b: z.string().min(1) }),
  whenAFloorIsMissed: z.strictObject({
    every: z.string().min(1),
    stopsAutomaticPublication: z.array(z.string()),
    stops: z.string().min(1),
  }),
  thresholds: z.array(
    z.strictObject({
      id: z.string().min(1),
      metric: z.string().regex(/^[CD]\d$/u),
      measure: z.string().min(1),
      kind: z.enum(['floor', 'target', 'diagnostic']),
      comparator: comparatorSchema.optional(),
      value: z.number().optional(),
      declared: z.iso.date(),
      note: z.string().optional(),
      // A later entry that changes an earlier one, which stays (metrics document, 4.1).
      revises: z.string().optional(),
      reason: z.string().optional(),
    }),
  ),
});

export type LabelsA = z.infer<typeof labelsASchema>;
export type LabelsB = z.infer<typeof labelsBSchema>;

export function readCollectionFile<Schema extends z.ZodType>(name: string, schema: Schema): z.infer<Schema> {
  const parsed = schema.safeParse(parse(readFileSync(new URL(name, COLLECTION_DIRECTORY), 'utf8')));
  if (!parsed.success) {
    throw new Error(`${name}: ${z.prettifyError(parsed.error)}`);
  }
  return parsed.data;
}

export const LABEL_FILES = {
  aOwner: 'labels/a.owner.yaml',
  aSecond: 'labels/a.second.yaml',
  bOwner: 'labels/b.owner.yaml',
  bSecond: 'labels/b.second.yaml',
  aGold: 'labels/a.gold.yaml',
  bGold: 'labels/b.gold.yaml',
  cFirst: 'labels/c.first.yaml',
  cSecond: 'labels/c.second.yaml',
  cGold: 'labels/c.gold.yaml',
  cFirstPosters: 'labels/c.first.posters.yaml',
  cSecondPosters: 'labels/c.second.posters.yaml',
  dFirst: 'labels/d.first.yaml',
  dSecond: 'labels/d.second.yaml',
  dGold: 'labels/d.gold.yaml',
} as const;

// The Places a label can name, one a line after the header: label, number, name, id.
export function placeLabels(): Set<string> {
  const lines = readFileSync(new URL('labels/places.tsv', COLLECTION_DIRECTORY), 'utf8').trim().split('\n');
  return new Set(lines.slice(1).map((line) => line.split('\t')[0]));
}
