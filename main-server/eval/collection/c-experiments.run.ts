/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { modelThrough } from '../../src/assistant/model-port.js';
import { type PlaceDto } from '../../src/places/dto/place.dto.js';
import { pricesOf } from '../cost.ts';
import { type Asked, askWithPosters, LIMITS } from './c-posters-call.ts';
import { dotEnv, EVAL_KEYS } from '../options.ts';
import { labelledPlaces, savedPage, savedPosts, type SavedPost } from './gold.ts';
import { ModelCalls } from './model-calls.ts';
import { type PostParsers, type ReadPost, readPost, workerParsers } from './read-post.ts';
import { hasUnread, judgementFirst, rulesAlone, rulesThenJudgement, withBareNumbers } from './c-variants.ts';
import { type GoldItemC, POLICIES } from './c-sittings.ts';
import { stepTables } from './c-tables.ts';
import { scoreSteps, type Steps, type SystemPost } from './score-c.ts';
import { LABEL_FILES, readCollectionFile } from './sets.ts';
import { goldCSchema, setCSchema } from './sets-c.ts';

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

function median(values: number[]): number | null {
  return values.length === 0 ? null : values.toSorted((x, y) => x - y)[Math.floor(values.length / 2)];
}

interface Tally {
  posts: Record<Variant, SystemPost[]>;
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
  const bare = withBareNumbers(post, record, html, parsers, places);
  const { posts } = tally;
  posts.r0.push(rulesAlone(id, post));
  posts.d.push(rulesAlone(id, bare));
  // One Judgement of the post by the base model serves (a), (b), (c) and (f).
  const base = await asking.ask('base', BASE, post, null);
  posts.a.push(rulesThenJudgement(id, post, base.judgement, places));
  if (hasUnread(post)) {
    count(tally, 'a', base);
  }
  posts.f.push(rulesThenJudgement(id, bare, base.judgement, places));
  if (hasUnread(bare)) {
    count(tally, 'f', base);
  }
  posts.b.push(judgementFirst(id, post, base.judgement, places, false));
  posts.c.push(judgementFirst(id, post, base.judgement, places, true));
  count(tally, 'b', base);
  count(tally, 'c', base);
  // (e): as (c), by the model one tier up, with the poster images where the post has them.
  const images = posters.get(record.post) ?? null;
  const up = await asking.ask(images === null ? 'up' : 'up-posters', UP, post, images);
  posts.e.push(judgementFirst(id, post, up.judgement, places, true));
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

type Results = { variant: Variant; steps: { policy: string; groups: { group: string; steps: Steps }[] }[] }[];

// Both Sources for each policy, then each variant per Source under today's policy.
function markdownOf(results: Results): string {
  const both = (variant: Results[number], policy: string): Steps | undefined =>
    variant.steps.find((each) => each.policy === policy)?.groups.find(({ group }) => group === 'Both')?.steps;
  const tables = POLICIES.map((policy) => {
    const rows = results.flatMap((variant) => {
      const steps = both(variant, policy);
      return steps === undefined ? [] : [{ label: variant.variant, steps }];
    });
    return `## ${policy}, both Sources\n\n${stepTables(rows)}`;
  });
  const perSource = results.map(({ variant, steps }) => {
    const rows = (steps[0]?.groups ?? []).map(({ group, steps: each }) => ({ label: group, steps: each }));
    return `## (${variant}) per Source, time-and-place\n\n${stepTables(rows)}`;
  });
  return `${[...tables, ...perSource].join('\n\n')}\n`;
}

it('runs the experiments on the development part', async () => {
  mkdirSync(RUN, { recursive: true });
  const asking = new Asking(dotEnv()[EVAL_KEYS[PROVIDER]] ?? '', Number(process.env.EXPERIMENT_BUDGET_USD ?? '10'));
  const context: Context = { parsers: await workerParsers(), places: labelledPlaces(), asking, posters: postersOf() };
  const saved = savedPosts();
  const development = readCollectionFile('set-c.yaml', setCSchema).filter(({ part }) => part === 'development');
  const tally: Tally = { posts: { r0: [], a: [], b: [], c: [], d: [], e: [], f: [] }, costs: {}, times: {} };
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
    steps: POLICIES.map((policy) => ({
      policy,
      groups: groups.map(([group, members]) => ({
        group,
        steps: scoreSteps(members, tally.posts[variant], policy, placeIds),
      })),
    })),
    posts: tally.posts[variant],
  }));
  writeFileSync(new URL('results.json', RUN), JSON.stringify({ spentUsd: asking.spent(), results }, null, 1));
  writeFileSync(new URL('results.md', RUN), markdownOf(results));
  expect(results).toHaveLength(VARIANTS.length);
});
