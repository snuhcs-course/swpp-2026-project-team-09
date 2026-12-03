/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-01  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-05  Opus 5.5   prompted by Jaehyun0320
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { z } from 'zod';

export const WEEKDAYS = ['월', '화', '수', '목', '금', '토', '일'] as const;

export type Weekday = (typeof WEEKDAYS)[number];

// When a session over several days is held: the weekdays, null for every day of its span; the daily hours, HH:mm, each
// null where the post gives none; and the days it leaves out, YYYY-MM-DD.
const periodSchema = z.strictObject({
  weekdays: z.array(z.enum(WEEKDAYS)).nullable(),
  hours: z.strictObject({ start: z.string().nullable(), end: z.string().nullable() }),
  except: z.array(z.string()),
});

export type AnsweredPeriod = z.infer<typeof periodSchema>;

// The model's answer. A time's format is not in the schema, since providers differ in the patterns they take: a time
// the checks cannot read fails them. Prompt variant `period-and-names` (P05-128): a name of each session and, for a
// session over several days, when it is held, in place of the flag `overPeriod`.
const answeredSessionSchema = z.strictObject({
  start: z.string().nullable(),
  end: z.string().nullable(),
  place: z.string().nullable(),
  name: z.string().nullable(),
  period: periodSchema.nullable(),
  lines: z.strictObject({
    start: z.array(z.string()),
    end: z.array(z.string()),
    place: z.array(z.string()),
    name: z.array(z.string()),
    period: z.array(z.string()),
  }),
});

export const judgementAnswerSchema = z.strictObject({
  isEvent: z.boolean(),
  sessions: z.array(answeredSessionSchema),
});

// An answer as saved before P05-128 renamed `announcesEvent` to `isEvent` (the evaluation's saved runs), read as now.
export function renamedAnswer(answer: unknown): unknown {
  if (typeof answer !== 'object' || answer === null || !('announcesEvent' in answer)) {
    return answer;
  }
  const { announcesEvent, ...rest } = answer;
  return { ...rest, isEvent: announcesEvent };
}

export type AnsweredSession = z.infer<typeof answeredSessionSchema>;

export type JudgementAnswer = z.infer<typeof judgementAnswerSchema>;

// What the server checks, each on its own, for each session.
export const JUDGEMENT_CHECKS = [
  'isEvent',
  'linesInPost',
  'dateAgrees',
  'weekdayAgrees',
  'timeAgrees',
  'notApplicationPeriod',
  'startBeforeEnd',
  'hasTimeOfDay',
  'length',
  'placeInLines',
  'placeMatches',
  'newSession',
  'timesConsistent',
  'nameInLines',
  'periodInLines',
  'postersAgree',
] as const;

export type JudgementCheck = (typeof JUDGEMENT_CHECKS)[number];

// A session of a stored Judgement. `globalEventId` is the event it was published as or attached to, or its Draft while it
// waits for an Administrator, and empty until then. `overPeriod` says whether it runs over several days, as a Judgement
// before P05-128 stored it, with no name and no period.
const judgedSessionSchema = answeredSessionSchema.extend({
  name: z.string().nullable().default(null),
  period: periodSchema.nullable().default(null),
  overPeriod: z.boolean(),
  // Read from the post's posters, by two readings that agree, not from a line of its text (P05-134).
  fromPoster: z.boolean().default(false),
  lines: answeredSessionSchema.shape.lines.extend({
    name: z.array(z.string()).default([]),
    period: z.array(z.string()).default([]),
  }),
  placeId: z.string().nullable(),
  // A Judgement stored before P05-128 names the first check `announcesEvent`.
  checks: z.array(
    z.strictObject({
      name: z.preprocess((name) => (name === 'announcesEvent' ? 'isEvent' : name), z.enum(JUDGEMENT_CHECKS)),
      passed: z.boolean(),
    }),
  ),
  passed: z.boolean(),
  globalEventId: z.string().nullable(),
});

export type JudgedSession = z.infer<typeof judgedSessionSchema>;

// What a Judgement's `sessions` column holds, empty when no answer came.
export function storedSessions(stored: unknown): JudgedSession[] {
  return stored === null ? [] : z.array(judgedSessionSchema).parse(stored);
}
