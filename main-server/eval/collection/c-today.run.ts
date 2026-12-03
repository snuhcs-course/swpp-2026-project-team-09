/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { type Asked } from './c-posters-call.ts';
import { labelledPlaces, savedPage, savedPosts } from './gold.ts';
import { readPost, workerParsers } from './read-post.ts';
import { isJudged, readingOf } from './reading.ts';
import { type GoldItemC, POLICIES, type Rate, scoreC, type SystemSession, wilson } from './score-c.ts';
import { goldCSchema, LABEL_FILES, readCollectionFile, setCSchema } from './sets.ts';

// Set C's development part as the code at this commit would publish it: the rules, then the Judgement where they miss,
// from the answers the experiments saved (collection-c-experiments/base.json, Haiku 5.5). No model is asked: a post
// with no saved answer stops the run. `pnpm eval:collection:c-today` writes eval/results/collection-c-today.{json,md}.
// The saved answers have the shape the model gave when they were asked; checks and rules after them are this commit's.

const RESULTS = new URL('../results/', import.meta.url);
const ANSWERS = new URL('../results/collection-c-experiments/base.json', import.meta.url);

function rate(value: Rate): string {
  const [low, high] = wilson(value);
  const share = value.n === 0 ? '—' : (value.k / value.n).toFixed(3);
  return `${value.k}/${value.n} = ${share} [${low.toFixed(2)}, ${high.toFixed(2)}]`;
}

function seoul(at: Date | null): string {
  return at === null ? 'none' : new Date(at.getTime() + 9 * 3600 * 1000).toISOString().slice(0, 16);
}

type Published = SystemSession & { via: string; title: string };

// What the development part's posts publish, and each item's Source.
async function publishedOf(): Promise<{ published: Published[]; sources: Map<string, string> }> {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the experiments' own file
  const answers = JSON.parse(readFileSync(ANSWERS, 'utf8')) as Record<string, Asked>;
  const parsers = await workerParsers();
  const places = labelledPlaces();
  const saved = savedPosts();
  const sources = new Map<string, string>();
  const published: Published[] = [];
  const development = readCollectionFile('set-c.yaml', setCSchema).filter(({ part }) => part === 'development');
  for (const { id, post } of development) {
    const record = saved.get(post);
    const answer = answers[post];
    if (record === undefined || answer === undefined) {
      throw new Error(`${post} has no saved page or answer`);
    }
    sources.set(id, record.source);
    const read = readPost(record, savedPage(post), parsers, places);
    const { outputs } = readingOf(read, isJudged(read) ? answer.judgement : null, places);
    for (const { number, start, placeId, passed, via, title } of outputs) {
      if (passed) {
        published.push({ id, number: number ?? 0, startsAt: start, placeId, via, title });
      }
    }
  }
  return { published, sources };
}

it("scores set C's development part with the rules and the saved Judgements", async () => {
  const { published, sources } = await publishedOf();
  const placeIds = new Map(labelledPlaces().map(({ label, id }) => [label, id]));
  const gold = readCollectionFile(LABEL_FILES.cGold, goldCSchema).items.filter(({ id }) => sources.has(id));
  const groups: [string, GoldItemC[]][] = [
    ['SNU Now', gold.filter(({ id }) => sources.get(id) === 'snu_events')],
    ['extra.snu', gold.filter(({ id }) => sources.get(id) === 'extra_snu')],
    ['Both', gold],
  ];
  const scores = POLICIES.map((policy) => ({
    policy,
    groups: groups.map(([name, items]) => ({ name, score: scoreC(items, published, policy, placeIds) })),
  }));
  const lines = [
    '# Set C, development part: the rules, then the saved Judgement where they miss',
    '',
    'Rates with Wilson 95% intervals. No model was asked: the answers are those of collection-c-experiments/base.json.',
    '',
    '| Policy | Source | Published right | Found | Missed | Wrongly published | Events: precision | Events: recall |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |',
    ...scores.flatMap(({ policy, groups: rows }) =>
      rows.map(
        ({ name, score }) =>
          `| ${policy} | ${name} | ${rate(score.publishedRight)} | ${rate(score.found)} | ${score.missed} | ${score.wronglyPublished} | ${rate(score.events.precision)} | ${rate(score.events.recall)} |`,
      ),
    ),
    '',
    '## Published',
    '',
    '| Item | Number | Start (Seoul) | Place | Via | Title |',
    '| --- | --- | --- | --- | --- | --- |',
    ...published.map(
      ({ id, number, startsAt, placeId, via, title }) =>
        `| ${id} | ${number} | ${seoul(startsAt)} | ${placeId ?? 'none'} | ${via} | ${title} |`,
    ),
  ];
  mkdirSync(RESULTS, { recursive: true });
  writeFileSync(new URL('collection-c-today.json', RESULTS), JSON.stringify({ published, scores }, null, 1));
  writeFileSync(new URL('collection-c-today.md', RESULTS), `${lines.join('\n')}\n`);
  expect(scores).toHaveLength(POLICIES.length);
});
