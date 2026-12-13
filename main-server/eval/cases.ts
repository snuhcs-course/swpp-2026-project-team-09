/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-22  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-31  Opus 5.5   prompted by TaeHyun79
 * 2026-10-31  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-01  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-02  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import { z } from 'zod';
import type { ClientCapability } from '../src/assistant/feature.js';
import { expectSchema } from './expect.ts';

// The cases (spec P19, "Cases"): YAML files under eval/cases/, eval/p4/cases/, eval/p5/cases/, eval/p6/cases/ and a large
// world's, one per category, each a list of cases. A case of `p4-answer` lives under eval/cases/. A case is a conversation and what the Assistant should do in it. This file reads
// them; what `expect` holds is the scorer's (eval/expect.ts).
//
// Three kinds of case, by their turns:
// - single turn: one User's message;
// - fixed history: the earlier turns written out, the Assistant's as the app would send them back (its text, its
//   cards by seed name, a library card by its key, its Proposal with seed names), and the User's last message, the
//   one scored;
// - live (`live: true`): only the User's messages; each is sent with the Assistant's real replies before it.

export const CASES_DIRECTORY = new URL('cases/', import.meta.url);

const P4_CASES_DIRECTORY = new URL('p4/cases/', import.meta.url);

const P5_CASES_DIRECTORY = new URL('p5/cases/', import.meta.url);

const LARGE_WORLD_CASES_DIRECTORY = new URL('p5/large-world-v1/cases/', import.meta.url);

const P6_CASES_DIRECTORY = new URL('p6/cases/', import.meta.url);

// The worlds a case can run in: `small`, P19's (eval/world.ts), `p4`, of the 공강 tools (eval/p4/world.ts), `p5`, of
// joining and finding (eval/p5/world.ts), `large-world-v1`, of finding at scale (eval/p5/large-world/world.ts), `p6`,
// of 관정 booking and the tutorial (eval/p6/world.ts), `p4-answer`, the P4 world asked from an app that draws
// answers on the map, whose cases stay out of the P4 suite, and `p6-answer`, the P6 world asked from such an app, whose
// cases stay out of the frozen P6 suite. A run is of one world.
export const WORLDS = ['small', 'p4', 'p5', 'large-world-v1', 'p6', 'p4-answer', 'p6-answer'] as const;

export type WorldName = (typeof WORLDS)[number];

// When a run of each world stands in Korea, unless a case gives its own `now`: 2026-10-21 (수) 14:05, 2026-11-02 (월)
// 11:30 for both of P4's, 2026-11-02 (월) 14:05 for both of P05's, and 2026-11-04 (수) 10:05 for both of P6's.
export const WORLD_CLOCKS: Record<WorldName, string> = {
  small: '2026-10-21T14:05:00+09:00',
  p4: '2026-11-02T11:30:00+09:00',
  p5: '2026-11-02T14:05:00+09:00',
  'large-world-v1': '2026-11-02T14:05:00+09:00',
  p6: '2026-11-04T10:05:00+09:00',
  'p4-answer': '2026-11-02T11:30:00+09:00',
  'p6-answer': '2026-11-04T10:05:00+09:00',
};

// What a run of each world sends beside the messages. P6's says the app can show 관정 booking, without which the library
// tools answer that the app is too old, and `p4-answer`'s and `p6-answer`'s say what the app sends with a context, that
// it also draws answers; the other worlds send nothing more, so their requests stay as their earlier runs'.
export const WORLD_REQUEST_FIELDS: Record<WorldName, { clientCapabilities?: ClientCapability[] }> = {
  small: {},
  p4: {},
  p5: {},
  'large-world-v1': {},
  p6: { clientCapabilities: ['library'] },
  'p4-answer': { clientCapabilities: ['library', 'answer'] },
  'p6-answer': { clientCapabilities: ['library', 'answer'] },
};

// What the current app says it draws with every chat request (ANSWER_CAPABILITIES in mobile/src/api/assistant-types.ts).
const APP_CAPABILITIES = ['library', 'answer', 'area', 'meet', 'events'] as const satisfies readonly ClientCapability[];

// The app with ticket 17's 바꾸기 and 그대로 두기, which says `plan-set` too.
const NEXT_APP = [...APP_CAPABILITIES, 'plan-set'] as const satisfies readonly ClientCapability[];

// The app with P10's ranked study places, which says `study-plan` too.
const STUDY_APP = [...APP_CAPABILITIES, 'study-plan'] as const satisfies readonly ClientCapability[];

// The app with P10's study answer together (ticket 07), which says `study-group` and not `study-plan`; and the app with
// both.
const STUDY_GROUP_APP = [...APP_CAPABILITIES, 'study-group'] as const satisfies readonly ClientCapability[];
const STUDY_BOTH_APP = [...STUDY_APP, 'study-group'] as const satisfies readonly ClientCapability[];

// The app of Iteration 5, with every capability it sends (mobile/src/api/capabilities.ts on 2026-12-04).
const RELEASED_APP = [
  ...APP_CAPABILITIES,
  'plan-set',
  'quest-cancel',
  'party-change',
  'pick',
  'study-plan',
  'study-group',
  'answers',
] as const satisfies readonly ClientCapability[];

const CAPABILITY_SETS = {
  app: APP_CAPABILITIES,
  'next-app': NEXT_APP,
  'study-app': STUDY_APP,
  'study-group-app': STUDY_GROUP_APP,
  'study-both-app': STUDY_BOTH_APP,
  'released-app': RELEASED_APP,
} as const;

// The map card a question is asked from, as a case writes it: an event's by its seed name, which the runner sends as
// its id, and a guide item's by its key.
export type CaseCard = { kind: 'event'; seed: string } | { kind: 'guide'; key: string };

// What a run of a case sends beside the messages: its world's fields, or the current app's capabilities when the case
// says so, and where the asker is when the case says. `cardId` reads an event card's seed name as the world's id.
export function requestFieldsOf(
  { world, capabilities, context }: EvalCase,
  cardId: (seed: string) => string = (seed) => seed,
): object {
  const { card, ...rest } = context ?? {};
  const sentCard =
    card === undefined
      ? {}
      : { card: card.kind === 'event' ? { kind: 'event', key: cardId(card.seed) } : { kind: 'guide', key: card.key } };
  return {
    ...WORLD_REQUEST_FIELDS[world],
    ...(capabilities === 'world' ? {} : { clientCapabilities: CAPABILITY_SETS[capabilities] }),
    ...(context === undefined ? {} : { context: { ...rest, ...sentCard } }),
  };
}

// The tutorial content a run of each world reads in the place of content/tutorial.yaml. The P6 suite reads its own copy,
// frozen with C0 (eval/p6/suite.yaml), so that a quest added to the app does not change it; the other worlds read the
// live file.
export const WORLD_TUTORIAL_FILES: Partial<Record<WorldName, string>> = {
  p6: fileURLToPath(new URL('p6/tutorial.yaml', import.meta.url)),
};

const seedName = z.string().min(1);

// A Restaurant card's seed is its key, the name `GET /menus` gives it. A library card's is its key too, which no world
// seeds: it is sent back as written, as the User left the card on the phone.
const cardSchema = z.strictObject({ kind: z.enum(['quest', 'globalEvent', 'restaurant', 'library']), seed: seedName });

// A Proposal the Assistant made, with its Place, its Global Event and its invitees by seed name. The endpoint checks
// the other values, as it does the app's; the join policies and Boards are the database's (prisma/schema.prisma).
const proposalSchema = z.strictObject({
  title: z.string(),
  description: z.string(),
  joinPolicy: z.enum(['open', 'approval', 'closed']),
  board: z.enum(['meal', 'career', 'hobby', 'show']).nullable(),
  capacity: z.int(),
  startsAt: z.iso.datetime({ offset: true }),
  place: seedName.nullable().default(null),
  globalEvent: seedName.nullable().default(null),
  invitees: z.array(seedName).default([]),
  // The User made it with 만들기: the app sends it back with the Quest's id.
  made: z.literal(true).optional(),
});

const userTurnSchema = z.strictObject({
  user: z.string().min(1),
  // A live case's expectation of this turn.
  expect: expectSchema.optional(),
});

const assistantTurnSchema = z.strictObject({
  assistant: z.strictObject({
    text: z.string().min(1),
    cards: z.array(cardSchema).default([]),
    proposal: proposalSchema.nullable().default(null),
  }),
});

export const caseSchema = z
  .strictObject({
    id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/u, 'Expected lowercase words joined by hyphens'),
    category: z.string().min(1),
    world: z.enum(WORLDS).default('small'),
    // When the case stands, if not at its world's clock.
    now: z.iso.datetime({ offset: true }).optional(),
    // Who asks, by a name in the world's `askers`, if not the world's User.
    asker: seedName.optional(),
    // `app`: the request says what the current app draws, every capability, in place of the world's (a meet needs
    // `meet`); `next-app`: and `plan-set` too, as the app with 바꾸기 will; `study-app`: and `study-plan`, as the app
    // with P10's study answer will; `study-group-app`: and `study-group` instead; `study-both-app`: and both.
    // `released-app`: every capability the Iteration 5 app sends.
    capabilities: z
      .enum(['world', 'app', 'next-app', 'study-app', 'study-group-app', 'study-both-app', 'released-app'])
      .default('world'),
    // Where the asker is, and the map's visible area, sent as the request's context as the app sends it; none is sent
    // without it. `card`: the map card the question is asked from (P05 tickets 119 and 124), which the app sends beside
    // the words "「name」(kind)에 대해: …".
    context: z
      .strictObject({
        location: z.strictObject({ latitude: z.number(), longitude: z.number() }).optional(),
        viewport: z
          .strictObject({ south: z.number(), west: z.number(), north: z.number(), east: z.number() })
          .optional(),
        card: z
          .discriminatedUnion('kind', [
            z.strictObject({ kind: z.literal('event'), seed: seedName }),
            z.strictObject({ kind: z.literal('guide'), key: z.string().min(1) }),
          ])
          .optional(),
      })
      .optional(),
    live: z.boolean().default(false),
    // A live case whose later turns send the answer on screen as the app does: the last answer's conditions, the plan
    // shown, and its plans in order, numbered from 1 (P05 ticket 51). Left out, every turn sends the case's context only.
    screen: z.boolean().default(false),
    // Run this many times, for pass^k (the repeated set).
    repeat: z.int().min(2).optional(),
    // Why the Assistant does not do this yet: scored as usual, reported apart.
    knownFailure: z.string().min(1).optional(),
    turns: z.array(z.union([userTurnSchema, assistantTurnSchema])).min(1),
    // What the scored turn should be, for the scorer: the last, or a live case's last when it gives none of its own. A
    // case of a suite whose labels are not yet drafted has none (eval/p6/ before C0); the scorer fails it.
    expect: expectSchema.optional(),
  })
  .refine(({ knownFailure, expect }) => knownFailure === undefined || expect?.knownFailure === undefined, {
    message: 'Give knownFailure on the case or in its expect, not both',
    path: ['knownFailure'],
  })
  .refine(({ turns }) => turns.findLastIndex((turn) => 'user' in turn) === turns.length - 1, {
    message: "The last turn must be the User's",
    path: ['turns'],
  })
  .refine(({ live, screen }) => live || !screen, { message: 'Only a live case carries the answer on screen' })
  .refine(({ live, turns }) => !live || turns.every((turn) => 'user' in turn), {
    message: "A live case holds only the User's turns",
    path: ['turns'],
  });

export type EvalCase = z.output<typeof caseSchema>;
export type CaseTurn = EvalCase['turns'][number];
export type CaseProposal = z.output<typeof proposalSchema>;
export type CaseKind = 'single' | 'history' | 'live';

export function kindOf({ live, turns }: EvalCase): CaseKind {
  if (live) {
    return 'live';
  }
  return turns.length === 1 ? 'single' : 'history';
}

function casesInDirectory(directory: URL): EvalCase[] {
  const files = readdirSync(directory)
    .filter((name) => name.endsWith('.yaml'))
    .toSorted();
  return files.flatMap((name) => {
    const parsed = z.array(caseSchema).safeParse(parse(readFileSync(new URL(name, directory), 'utf8')));
    if (!parsed.success) {
      throw new Error(`${name}: ${z.prettifyError(parsed.error)}`);
    }
    return parsed.data;
  });
}

// Every case of every file in the directories, in the order of the files' names and then as written. A case that does
// not fit the schema, or an id used twice, fails the whole load.
export function loadCases(
  directories: readonly URL[] = [
    CASES_DIRECTORY,
    P4_CASES_DIRECTORY,
    P5_CASES_DIRECTORY,
    LARGE_WORLD_CASES_DIRECTORY,
    P6_CASES_DIRECTORY,
  ],
): EvalCase[] {
  const cases = directories.flatMap((directory) => casesInDirectory(directory));
  const seen = new Set<string>();
  for (const { id } of cases) {
    if (seen.has(id)) {
      throw new Error(`The case id ${id} is used twice`);
    }
    seen.add(id);
  }
  return cases;
}

export function casesIn(cases: readonly EvalCase[], world: WorldName): EvalCase[] {
  return cases.filter((evalCase) => evalCase.world === world);
}

// When the case stands, in Korea.
export function nowOf({ world, now }: EvalCase): string {
  return now ?? WORLD_CLOCKS[world];
}

// What to run: the cases in any of `categories` or named in `caseIds`, or every case when both are empty. A category or
// an id that no case has is refused, so that a typo does not run nothing.
export function selectCases(cases: EvalCase[], categories: readonly string[], caseIds: readonly string[]): EvalCase[] {
  const unknown = [
    ...categories.filter((category) => !cases.some((evalCase) => evalCase.category === category)),
    ...caseIds.filter((id) => !cases.some((evalCase) => evalCase.id === id)),
  ];
  if (unknown.length > 0) {
    throw new Error(`No case has the category or id: ${unknown.join(', ')}`);
  }
  if (categories.length === 0 && caseIds.length === 0) {
    return cases;
  }
  return cases.filter(({ id, category }) => categories.includes(category) || caseIds.includes(id));
}

// The cases with no expectation of their last turn, which a run can only fail: a suite before its labels are drafted.
export function unlabelled(cases: readonly EvalCase[]): EvalCase[] {
  return cases.filter(({ expect, turns }) => {
    const last = turns.at(-1);
    return expect === undefined && (last === undefined || !('user' in last) || last.expect === undefined);
  });
}

// How many times a case runs: once, or for a case of the repeated set, `repeat` when given and else its own count.
export function repetitionsOf(evalCase: EvalCase, repeat: number | null): number {
  return evalCase.repeat === undefined ? 1 : (repeat ?? evalCase.repeat);
}

// The turns sent to the model in one run of the case: each of a live case's, one for the others.
export function sentTurnsOf(evalCase: EvalCase): number {
  return kindOf(evalCase) === 'live' ? evalCase.turns.length : 1;
}
