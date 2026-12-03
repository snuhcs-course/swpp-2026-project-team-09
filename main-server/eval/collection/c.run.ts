/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { mkdirSync, writeFileSync } from 'node:fs';
import { labelledPlaces, savedPage, savedPosts } from './gold.ts';
import { readPost, workerParsers } from './read-post.ts';
import { type GoldItemC, POLICIES, type Rate, scoreC, type SystemSession, wilson } from './score-c.ts';
import { goldCSchema, LABEL_FILES, readCollectionFile, setCSchema } from './sets.ts';

// Set C's run with the rules alone, `r0`, which `pnpm eval:collection:c` starts: no model is asked. A session the rules
// read is published as it is. The record goes to eval/results/collection-c-r0.{json,md}; with SET_C_PART=development it
// reads that part alone and goes to collection-c-r0-development.{json,md}.

const RESULTS = new URL('../results/', import.meta.url);
const PART = process.env.SET_C_PART ?? null;

function rate(value: Rate): string {
  const [low, high] = wilson(value);
  const share = value.n === 0 ? '—' : (value.k / value.n).toFixed(3);
  return `${value.k}/${value.n} = ${share} [${low.toFixed(2)}, ${high.toFixed(2)}]`;
}

it('scores set C with the rules alone', async () => {
  const parsers = await workerParsers();
  const places = labelledPlaces();
  const placeIds = new Map(places.map(({ label, id }) => [label, id]));
  const saved = savedPosts();
  const sources = new Map<string, string>();
  const published: SystemSession[] = [];
  const drawn = readCollectionFile('set-c.yaml', setCSchema).filter(({ part }) => PART === null || part === PART);
  for (const { id, post } of drawn) {
    const record = saved.get(post);
    if (record === undefined) {
      throw new Error(`${post} is not in posts.yaml`);
    }
    sources.set(id, record.source);
    for (const session of readPost(record, savedPage(post), parsers, places).sessions) {
      if (session.readByRules) {
        published.push({ id, number: session.number, startsAt: session.startsAt, placeId: session.placeId });
      }
    }
  }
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
    `# Set C, r0: the rules alone${PART === null ? '' : `, ${PART} part`}`,
    '',
    'Rates with Wilson 95% intervals. No model was asked.',
    '',
    '| Policy | Source | Published right | Found | Missed | Wrongly published | Events: precision | Events: recall |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |',
    ...scores.flatMap(({ policy, groups: rows }) =>
      rows.map(
        ({ name, score }) =>
          `| ${policy} | ${name} | ${rate(score.publishedRight)} | ${rate(score.found)} | ${score.missed} | ${score.wronglyPublished} | ${rate(score.events.precision)} | ${rate(score.events.recall)} |`,
      ),
    ),
  ];
  mkdirSync(RESULTS, { recursive: true });
  const name = PART === null ? 'collection-c-r0' : `collection-c-r0-${PART}`;
  writeFileSync(new URL(`${name}.json`, RESULTS), JSON.stringify({ published, scores }, null, 1));
  writeFileSync(new URL(`${name}.md`, RESULTS), `${lines.join('\n')}\n`);
  expect(scores).toHaveLength(POLICIES.length);
});
