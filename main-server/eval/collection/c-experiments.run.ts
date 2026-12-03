/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { modelThrough } from '../../src/assistant/model-port.js';
import { isReadByRules } from '../../src/global-events/collected-posts.service.js';
import { eventsCollectedSchema } from '../../src/global-events/dto/events-collected.dto.js';
import { namedPlace } from '../../src/global-events/named-place.js';
import { type PlaceDto } from '../../src/places/dto/place.dto.js';
import { pricesOf } from '../cost.ts';
import { type Asked, askWithPosters, LIMITS } from './c-posters-call.ts';
import { dotEnv, EVAL_KEYS } from '../options.ts';
import { labelledPlaces, savedPage, savedPosts, type SavedPost } from './gold.ts';
import { ModelCalls, type StoredJudgement } from './model-calls.ts';
import { type PostParsers, type ReadPost, readPost, workerParsers } from './read-post.ts';
import { type OutputSession, readingOf } from './reading.ts';
import { type GoldItemC, POLICIES, scoreC, type SystemSession } from './score-c.ts';
import { goldCSchema, LABEL_FILES, readCollectionFile, setCSchema } from './sets.ts';

// Set C's experiments on how to use the AI (README, Set C), which `pnpm eval:collection:c-experiments` starts. They read
// the DEVELOPMENT part only. Every answer is saved under the run folder, and a saved answer is read back instead of
// asked again, so a rerun costs nothing. No production code is changed: a variant that would change it is played here.
// EXPERIMENT_BUDGET_USD caps the spend of the whole run, USD 10 unless it says otherwise.

const RUN = new URL('../results/collection-c-experiments/', import.meta.url);
const PROVIDER = 'openrouter';
const BASE = 'anthropic/claude-haiku-5.5';
const UP = 'anthropic/claude-sonnet-5.5';
const VARIANTS = ['r0', 'a', 'b', 'c', 'd', 'e', 'f'] as const;
type Variant = (typeof VARIANTS)[number];

type AskedFile = Record<string, Asked>;

function readAsked(name: string): AskedFile {
  const file = new URL(`${name}.json`, RUN);
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the run's own file, written below
  return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as AskedFile) : {};
}

// The calls of the run, one saved file per kind of call, and what they cost.
class Asking {
  private readonly calls = new Map<string, ModelCalls>();
  private postersSpent = 0;

  constructor(
    private readonly key: string,
    private readonly budget: number,
  ) {}

  spent(): number {
    return this.postersSpent + [...this.calls.values()].reduce((sum, each) => sum + each.usage().costUsd, 0);
  }

  async ask(file: string, model: string, post: ReadPost, images: Buffer[] | null): Promise<Asked> {
    const answers = readAsked(file);
    const before = answers[post.post];
    if (before !== undefined) {
      return before;
    }
    if (this.spent() > this.budget) {
      throw new Error(`The budget of USD ${this.budget} is spent`);
    }
    let entry: Asked;
    if (images === null) {
      const made = await this.callsOf(model);
      const cost = made.usage().costUsd;
      const startedAt = Date.now();
      const judgement = await made.judgement(post);
      entry = { judgement, costUsd: made.usage().costUsd - cost, ms: Date.now() - startedAt };
    } else {
      const posterModel = modelThrough(PROVIDER, this.key, model, 'off');
      entry = await askWithPosters(posterModel, post, images, await pricesOf(PROVIDER, model));
      this.postersSpent += entry.costUsd;
    }
    answers[post.post] = entry;
    writeFileSync(new URL(`${file}.json`, RUN), JSON.stringify(answers, null, 1));
    return entry;
  }

  private async callsOf(model: string): Promise<ModelCalls> {
    const made =
      this.calls.get(model) ??
      new ModelCalls(
        {
          model: this.key === '' ? null : modelThrough(PROVIDER, this.key, model, 'off'),
          asksForJudgements: true,
          limits: LIMITS,
          prices: await pricesOf(PROVIDER, model),
          budgetUsd: this.budget,
        },
        { judgements: {}, choices: {} },
      );
    this.calls.set(model, made);
    return made;
  }
}

function asSystem(id: string, outputs: OutputSession[]): SystemSession[] {
  return outputs
    .filter(({ passed }) => passed)
    .map(({ number, start, placeId }) => ({ id, number: number ?? 0, startsAt: start, placeId }));
}

function seoulDay(at: Date | null): string | null {
  return at === null ? null : new Date(at.getTime() + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

function median(values: number[]): number | null {
  return values.length === 0 ? null : values.toSorted((x, y) => x - y)[Math.floor(values.length / 2)];
}

// (d): the rules, with a place that writes only a building number read as on Gwanak.
function withBareNumbers(
  id: string,
  record: SavedPost,
  html: string,
  parsers: PostParsers,
  places: PlaceDto[],
): SystemSession[] {
  const collected =
    record.source === 'snu_events' ? parsers.snuEvents(html, record.key) : parsers.extraSnu(html, record.key);
  const [parsed] = eventsCollectedSchema.parse({
    source: record.source,
    collectedAt: record.fetchedAt.toISOString(),
    failureReason: null,
    posts: [collected],
  }).posts;
  return (parsed?.sessions ?? []).flatMap((session) => {
    const named = namedPlace(session.place, places, 'gwanak');
    return isReadByRules(session, named)
      ? [{ id, number: session.number, startsAt: session.start?.at ?? null, placeId: named?.id ?? null }]
      : [];
  });
}

// The Judgement's passed sessions in place of the rules', and the rules' session on a day none of them covers.
function judgementFirst(
  id: string,
  post: ReadPost,
  judgement: StoredJudgement,
  places: PlaceDto[],
): {
  alone: SystemSession[];
  kept: SystemSession[];
} {
  const unread = { ...post, sessions: post.sessions.map((session) => ({ ...session, readByRules: false })) };
  const alone = asSystem(id, readingOf(unread, judgement, places).outputs);
  const covered = new Set(alone.map(({ startsAt }) => seoulDay(startsAt)));
  const rules = post.sessions
    .filter(({ readByRules, startsAt }) => readByRules && !covered.has(seoulDay(startsAt)))
    .map((s) => ({ id, number: s.number, startsAt: s.startsAt, placeId: s.placeId }));
  return { alone, kept: [...alone, ...rules] };
}

interface Tally {
  published: Record<Variant, SystemSession[]>;
  costs: Partial<Record<Variant, number[]>>;
  times: Partial<Record<Variant, number[]>>;
}

function count(tally: Tally, variant: Variant, { costUsd, ms }: Asked): void {
  (tally.costs[variant] ??= []).push(costUsd);
  (tally.times[variant] ??= []).push(ms);
}

interface Context {
  parsers: PostParsers;
  places: PlaceDto[];
  asking: Asking;
  posters: Map<string, Buffer[]>;
}

async function runPost(id: string, record: SavedPost, context: Context, tally: Tally): Promise<void> {
  const { parsers, places, asking, posters } = context;
  const html = savedPage(record.post);
  const post = readPost(record, html, parsers, places);
  const { published } = tally;
  published.r0.push(
    ...post.sessions
      .filter(({ readByRules }) => readByRules)
      .map((s) => ({ id, number: s.number, startsAt: s.startsAt, placeId: s.placeId })),
  );
  const bare = withBareNumbers(id, record, html, parsers, places);
  published.d.push(...bare);
  // One Judgement of the post by the base model serves (a), (b) and (c).
  const base = await asking.ask('base', BASE, post, null);
  const judged = post.sessions.some(({ readByRules }) => !readByRules);
  published.a.push(...asSystem(id, readingOf(post, judged ? base.judgement : null, places).outputs));
  if (judged) {
    count(tally, 'a', base);
  }
  // (f): (a) after (d), the Judgement only for a post with a session the rules with bare numbers did not read.
  const byNumber = new Map(bare.map((session) => [session.number, session]));
  const withBare = {
    ...post,
    sessions: post.sessions.map((session) => ({
      ...session,
      readByRules: byNumber.has(session.number),
      placeId: byNumber.get(session.number)?.placeId ?? session.placeId,
    })),
  };
  const judgedWithBare = withBare.sessions.some(({ readByRules }) => !readByRules);
  published.f.push(...asSystem(id, readingOf(withBare, judgedWithBare ? base.judgement : null, places).outputs));
  if (judgedWithBare) {
    count(tally, 'f', base);
  }
  const { alone, kept } = judgementFirst(id, post, base.judgement, places);
  published.b.push(...alone);
  published.c.push(...kept);
  count(tally, 'b', base);
  count(tally, 'c', base);
  // (e): as (c), by the model one tier up, with the poster images where the post has them.
  const images = posters.get(record.post) ?? null;
  const up = await asking.ask(images === null ? 'up' : 'up-posters', UP, post, images);
  published.e.push(...judgementFirst(id, post, up.judgement, places).kept);
  count(tally, 'e', up);
}

function postersOf(): Map<string, Buffer[]> {
  const posters = new Map<string, Buffer[]>();
  const text = readFileSync(new URL('posters.yaml', import.meta.url), 'utf8');
  for (const [, post, file] of text.matchAll(/post: (\S+)\n\s+file: (\S+)/gu)) {
    posters.set(post, [...(posters.get(post) ?? []), readFileSync(new URL(file, import.meta.url))]);
  }
  return posters;
}

it('runs the experiments on the development part', async () => {
  mkdirSync(RUN, { recursive: true });
  const asking = new Asking(dotEnv()[EVAL_KEYS[PROVIDER]] ?? '', Number(process.env.EXPERIMENT_BUDGET_USD ?? '10'));
  const context: Context = { parsers: await workerParsers(), places: labelledPlaces(), asking, posters: postersOf() };
  const saved = savedPosts();
  const development = readCollectionFile('set-c.yaml', setCSchema).filter(({ part }) => part === 'development');
  const tally: Tally = { published: { r0: [], a: [], b: [], c: [], d: [], e: [], f: [] }, costs: {}, times: {} };
  const sources = new Map<string, string>();
  for (const { id, post } of development) {
    const record = saved.get(post);
    if (record === undefined) {
      throw new Error(`${post} is not in posts.yaml`);
    }
    sources.set(id, record.source);
    // oxlint-disable-next-line no-await-in-loop -- one call at a time, so that the budget stops the run in time
    await runPost(id, record, context, tally);
  }
  const gold = new Map(readCollectionFile(LABEL_FILES.cGold, goldCSchema).items.map((item) => [item.id, item]));
  const items = development.map(({ id }) => gold.get(id)).filter((item): item is GoldItemC => item !== undefined);
  const groups: [string, GoldItemC[]][] = [
    ['SNU Now', items.filter(({ id }) => sources.get(id) === 'snu_events')],
    ['extra.snu', items.filter(({ id }) => sources.get(id) === 'extra_snu')],
    ['Both', items],
  ];
  const placeIds = new Map(labelledPlaces().map(({ label, id }) => [label, id]));
  const results = VARIANTS.map((variant) => ({
    variant,
    costUsd: (tally.costs[variant] ?? []).reduce((sum, each) => sum + each, 0),
    medianMs: median(tally.times[variant] ?? []),
    scores: POLICIES.map((policy) => ({
      policy,
      groups: groups.map(([group, members]) => ({
        group,
        score: scoreC(members, tally.published[variant], policy, placeIds),
      })),
    })),
    sessions: tally.published[variant],
  }));
  writeFileSync(new URL('results.json', RUN), JSON.stringify({ spentUsd: asking.spent(), results }, null, 1));
  expect(results).toHaveLength(VARIANTS.length);
});
