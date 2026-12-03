/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { mkdirSync, writeFileSync } from 'node:fs';
import { SavedAnswers } from './c-answers.ts';
import { SavedPosterReadings } from './c-posters.ts';
import { needsPosters } from '../../src/global-events/poster-reading.js';
import { type GoldItemC, POLICIES } from './c-sittings.ts';
import { stepTables } from './c-tables.ts';
import { labelledPlaces, savedPage, savedPosts } from './gold.ts';
import { DAY_ONLY, readPost, workerParsers } from './read-post.ts';
import { isJudged, type OutputSession, readingOf } from './reading.ts';
import { missedRows } from './c-missed.ts';
import { scoreSteps, type SystemPost } from './score-c.ts';
import { LABEL_FILES, readCollectionFile } from './sets.ts';
import { goldCSchema, setCSchema } from './sets-c.ts';

// Set C's development part as the code at this commit would publish it: the rules, then the Judgement where they miss,
// from the answers saved in collection-c-experiments (`c-answers.ts`): SET_C_ANSWERS names the prompt variant, `base`
// (Haiku 5.5 before P05-128) unless it says otherwise. A post with no saved answer stops the run unless SET_C_ASK=1.
// Each sitting is scored on the title the code stores, not on a computed one. `pnpm eval:collection:c-today` writes
// eval/results/collection-c-today-<variant>.{json,md}. The rules, the checks and the titles are this commit's.

const RESULTS = new URL('../results/', import.meta.url);
const VARIANT = process.env.SET_C_ANSWERS ?? 'base';
// SET_C_POSTERS=1 also reads the posters of a post whose text gives no time or place (P05-134).
const POSTERS = process.env.SET_C_POSTERS === '1' ? new SavedPosterReadings(process.env.SET_C_ASK === '1', 1) : null;
const ANSWERS = new SavedAnswers(
  VARIANT,
  process.env.SET_C_ASK === '1',
  Number(process.env.EXPERIMENT_BUDGET_USD ?? '5'),
);

function postersLines(): string[] {
  if (POSTERS === null) {
    return [];
  }
  const costs = POSTERS.costs();
  const all = costs.reduce((sum, each) => sum + each, 0);
  return [
    '',
    `Posters read twice for ${costs.length} posts, USD ${all.toFixed(4)} in all (USD ${POSTERS.spentUsd().toFixed(4)} in this run).`,
  ];
}

function seoul(at: Date | null): string {
  return at === null ? 'none' : new Date(at.getTime() + 9 * 3600 * 1000).toISOString().slice(0, 16);
}

// What the development part's posts publish, and each item's Source.
async function postsOf(): Promise<{
  posts: SystemPost[];
  sources: Map<string, string>;
  outputs: Map<string, OutputSession[]>;
}> {
  const parsers = await workerParsers();
  const places = labelledPlaces();
  const saved = savedPosts();
  const sources = new Map<string, string>();
  const posts: SystemPost[] = [];
  const outputs = new Map<string, OutputSession[]>();
  const development = readCollectionFile('set-c.yaml', setCSchema).filter(({ part }) => part === 'development');
  for (const { id, post } of development) {
    const record = saved.get(post);
    if (record === undefined) {
      throw new Error(`${post} has no saved page`);
    }
    sources.set(id, record.source);
    const read = readPost(record, savedPage(post), parsers, places);
    // oxlint-disable-next-line no-await-in-loop -- one call at a time, so that the budget stops the run in time
    const asked = isJudged(read) ? (await ANSWERS.of(read)).judgement : null;
    const answer = asked?.answer ?? null;
    // oxlint-disable-next-line no-await-in-loop -- one call at a time, so that the budget stops the run in time
    const posters = POSTERS === null || answer === null || !needsPosters(answer) ? null : await POSTERS.of(read);
    const reading = readingOf(read, asked, places, posters).outputs;
    outputs.set(id, reading);
    const sittings = reading.map(({ start, end, placeId, overPeriod, passed, title }) => ({
      start,
      end,
      placeId,
      overPeriod,
      published: passed,
      title,
    }));
    const takenByRules = sittings.some(({ published }) => published);
    posts.push({ id, title: read.title, takenAsEvent: asked?.answer?.isEvent ?? takenByRules, sittings });
  }
  return { posts, sources, outputs };
}

it("scores set C's development part with the rules and the saved Judgements", async () => {
  const { posts, sources, outputs } = await postsOf();
  const placeIds = new Map(labelledPlaces().map(({ label, id }) => [label, id]));
  const gold = readCollectionFile(LABEL_FILES.cGold, goldCSchema).items.filter(({ id }) => sources.has(id));
  const groups: [string, GoldItemC[]][] = [
    ['SNU Now', gold.filter(({ id }) => sources.get(id) === 'snu_events')],
    ['extra.snu', gold.filter(({ id }) => sources.get(id) === 'extra_snu')],
    ['Both', gold],
  ];
  const scores = POLICIES.map((policy) => ({
    policy,
    groups: groups.map(([group, items]) => ({ group, steps: scoreSteps(items, posts, policy, placeIds) })),
  }));
  const published = posts.flatMap(({ id, sittings }) =>
    sittings
      .filter(({ published: isPublished }) => isPublished)
      .map(({ start, placeId, title }) => `| ${id} | ${seoul(start)} | ${placeId ?? 'none'} | ${title ?? ''} |`),
  );
  const markdown = [
    `# Set C, development part: the rules, then the Judgement where they miss (${VARIANT})`,
    '',
    `The answers are those of collection-c-experiments/${VARIANT}.json; USD ${ANSWERS.spentUsd().toFixed(3)} spent on new ones in this run. Rates with Wilson 95% intervals.`,
    ...postersLines(),
    '',
    ...scores.map(
      ({ policy, groups: rows }) =>
        `## ${policy}\n\n${stepTables(rows.map(({ group, steps }) => ({ label: group, steps })))}\n`,
    ),
    '## Missed under time-and-place',
    '',
    '| Item | Gold start | Gold place | What was read that day |',
    '| --- | --- | --- | --- |',
    ...missedRows(gold, posts, outputs, placeIds),
    '',
    '## Published',
    '',
    '| Item | Start (Seoul) | Place | Title |',
    '| --- | --- | --- | --- |',
    ...published,
  ];
  mkdirSync(RESULTS, { recursive: true });
  const name = `collection-c-today-${VARIANT}${DAY_ONLY ? '-day-only' : ''}${POSTERS === null ? '' : '-posters'}`;
  writeFileSync(new URL(`${name}.json`, RESULTS), JSON.stringify({ posts, scores }, null, 1));
  writeFileSync(new URL(`${name}.md`, RESULTS), `${markdown.join('\n')}\n`);
  expect(scores).toHaveLength(POLICIES.length);
});
