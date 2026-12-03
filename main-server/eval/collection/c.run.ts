/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { mkdirSync, writeFileSync } from 'node:fs';
import { rulesAlone } from './c-variants.ts';
import { labelledPlaces, savedPage, savedPosts } from './gold.ts';
import { readPost, workerParsers } from './read-post.ts';
import { type GoldItemC, POLICIES } from './c-sittings.ts';
import { stepTables } from './c-tables.ts';
import { scoreSteps, type SystemPost } from './score-c.ts';
import { LABEL_FILES, readCollectionFile } from './sets.ts';
import { goldCSchema, setCSchema } from './sets-c.ts';

// Set C's run with the rules alone, `r0`, on all 200 posts, which `pnpm eval:collection:c` starts: no model is asked. A
// session the rules read is published as it is. The record goes to eval/results/collection-c-r0.{json,md}.

const RESULTS = new URL('../results/', import.meta.url);

it('scores set C with the rules alone', async () => {
  const parsers = await workerParsers();
  const places = labelledPlaces();
  const placeIds = new Map(places.map(({ label, id }) => [label, id]));
  const saved = savedPosts();
  const sources = new Map<string, string>();
  const posts: SystemPost[] = [];
  for (const { id, post } of readCollectionFile('set-c.yaml', setCSchema)) {
    const record = saved.get(post);
    if (record === undefined) {
      throw new Error(`${post} is not in posts.yaml`);
    }
    sources.set(id, record.source);
    posts.push(rulesAlone(id, readPost(record, savedPage(post), parsers, places)));
  }
  const gold = readCollectionFile(LABEL_FILES.cGold, goldCSchema).items;
  const groups: [string, GoldItemC[]][] = [
    ['SNU Now', gold.filter(({ id }) => sources.get(id) === 'snu_events')],
    ['extra.snu', gold.filter(({ id }) => sources.get(id) === 'extra_snu')],
    ['Both', gold],
  ];
  const scores = POLICIES.map((policy) => ({
    policy,
    groups: groups.map(([group, items]) => ({ group, steps: scoreSteps(items, posts, policy, placeIds) })),
  }));
  const markdown = scores.map(
    ({ policy, groups: rows }) =>
      `## ${policy}\n\n${stepTables(rows.map(({ group, steps }) => ({ label: group, steps })))}`,
  );
  mkdirSync(RESULTS, { recursive: true });
  writeFileSync(new URL('collection-c-r0.json', RESULTS), JSON.stringify({ posts, scores }, null, 1));
  writeFileSync(
    new URL('collection-c-r0.md', RESULTS),
    `# Set C, r0: the rules alone, all 200 posts\n\nNo model was asked. Rates with Wilson 95% intervals.\n\n${markdown.join('\n\n')}\n`,
  );
  expect(scores).toHaveLength(POLICIES.length);
});
