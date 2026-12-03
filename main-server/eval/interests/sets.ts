/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { z } from 'zod';

// The interest-fit sets (README.md here): the list, the free words, the events of set C, the written 파티, and their
// labels. Each label file lists for every item the interests that fit and those that are unclear, each with its
// evidence; every other interest does not fit.

export const INTERESTS_DIRECTORY = new URL('./', import.meta.url);

const partSchema = z.enum(['development', 'held-out']);
export type Part = z.infer<typeof partSchema>;

export const topicsSchema = z.strictObject({
  topics: z.array(z.strictObject({ name: z.string().min(1), meaning: z.string().min(1) })).length(22),
});

export const wordsSchema = z.strictObject({ words: z.array(z.string().min(1)).length(20) });

export const eventsSchema = z.strictObject({
  events: z.array(
    z.strictObject({
      id: z.string().regex(/^c-\d{3}$/u),
      post: z.string().regex(/^(?:snu-\d+|extra-PGM\d+)$/u),
      part: partSchema,
      title: z.string().min(1),
    }),
  ),
});

export const partiesSchema = z.strictObject({
  parties: z.array(
    z.strictObject({
      id: z.string().regex(/^p-\d{3}$/u),
      part: partSchema,
      kind: z.string().min(1),
      title: z.string().min(1),
      description: z.string(),
      place: z.string().min(1),
      time: z.string().min(1),
    }),
  ),
});

const evidenceSchema = z.record(z.string(), z.string().min(1));

export const labelsSchema = z.strictObject({
  labeller: z.string().min(1),
  labelledOn: z.iso.date(),
  items: z.array(
    z.strictObject({
      id: z.string().regex(/^[cp]-\d{3}$/u),
      fits: evidenceSchema,
      unclear: evidenceSchema,
    }),
  ),
});

export const goldSchema = labelsSchema.extend({
  items: z.array(
    z.strictObject({
      id: z.string().regex(/^[cp]-\d{3}$/u),
      fits: evidenceSchema,
      unclear: evidenceSchema,
      // The interests the two passes read differently, each with how the third reading settled it.
      settled: z.record(z.string(), z.string().min(1)),
    }),
  ),
});

export const thresholdsSchema = z.strictObject({
  status: z.enum(['proposed', 'ruled']),
  writtenOn: z.iso.date(),
  ruledOn: z.iso.date().optional(),
  heldOut: z
    .strictObject({
      methods: z.array(z.enum(['today', 'list', 'judge', 'score', 'embed'])),
      scoreThreshold: z.number(),
      runs: z.number().int().positive(),
    })
    .optional(),
  thresholds: z.array(
    z.strictObject({
      metric: z.enum(['precision', 'recall']),
      interests: z.enum(['topics', 'words']),
      floor: z.number().min(0).max(1),
      target: z.number().min(0).max(1),
      // Methods the user ruled are not held to this threshold; their value is still reported.
      exempt: z.array(z.string()).optional(),
    }),
  ),
});

export type Labels = z.infer<typeof labelsSchema>;
export type Gold = z.infer<typeof goldSchema>;

export function readInterestsFile<Schema extends z.ZodType>(name: string, schema: Schema): z.infer<Schema> {
  return schema.parse(parse(readFileSync(new URL(name, INTERESTS_DIRECTORY), 'utf8')));
}

export const FILES = {
  topics: 'topics.yaml',
  words: 'words.yaml',
  events: 'events.yaml',
  parties: 'parties.yaml',
  eventsFirst: 'labels/events.first.yaml',
  eventsSecond: 'labels/events.second.yaml',
  eventsGold: 'labels/events.gold.yaml',
  partiesFirst: 'labels/parties.first.yaml',
  partiesSecond: 'labels/parties.second.yaml',
  partiesGold: 'labels/parties.gold.yaml',
  thresholds: 'thresholds.yaml',
} as const;

export function topicNames(): string[] {
  return readInterestsFile(FILES.topics, topicsSchema).topics.map(({ name }) => name);
}

export function freeWords(): string[] {
  return readInterestsFile(FILES.words, wordsSchema).words;
}
