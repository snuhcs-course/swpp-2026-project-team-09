/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { type Asked } from './c-posters-call.ts';
import { type GoldItemC, POLICIES } from './c-sittings.ts';
import { stepTables } from './c-tables.ts';
import { labelledPlaces, savedPage, savedPosts } from './gold.ts';
import { readPost, workerParsers } from './read-post.ts';
import { isJudged, readingOf } from './reading.ts';
import { scoreSteps, type SystemPost } from './score-c.ts';
import { LABEL_FILES, readCollectionFile } from './sets.ts';
import { goldCSchema, setCSchema } from './sets-c.ts';

// Set C's development part as the code at this commit would publish it: the rules, then the Judgement where they miss,
// from the answers the experiments saved (collection-c-experiments/base.json, Haiku 5.5). No model is asked: a post
// with no saved answer stops the run. Each sitting is scored on the title the code stores, not on a computed one.
// `pnpm eval:collection:c-today` writes eval/results/collection-c-today.{json,md}. The saved answers have the shape the
// model gave when they were asked; the rules, the checks and the titles after them are this commit's.

const RESULTS = new URL('../results/', import.meta.url);
const ANSWERS = new URL('../results/collection-c-experiments/base.json', import.meta.url);

function seoul(at: Date | null): string {
  return at === null ? 'none' : new Date(at.getTime() + 9 * 3600 * 1000).toISOString().slice(0, 16);
}

// What the development part's posts publish, and each item's Source.
async function postsOf(): Promise<{ posts: SystemPost[]; sources: Map<string, string> }> {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the experiments' own file
  const answers = JSON.parse(readFileSync(ANSWERS, 'utf8')) as Record<string, Asked>;
  const parsers = await workerParsers();
  const places = labelledPlaces();
  const saved = savedPosts();
  const sources = new Map<string, string>();
  const posts: SystemPost[] = [];
  const development = readCollectionFile('set-c.yaml', setCSchema).filter(({ part }) => part === 'development');
  for (const { id, post } of development) {
    const record = saved.get(post);
    const answer = answers[post];
    if (record === undefined || answer === undefined) {
      throw new Error(`${post} has no saved page or answer`);
    }
    sources.set(id, record.source);
    const read = readPost(record, savedPage(post), parsers, places);
    const asked = isJudged(read) ? answer.judgement : null;
    const sittings = readingOf(read, asked, places).outputs.map(
      ({ start, end, placeId, overPeriod, passed, title }) => ({
        start,
        end,
        placeId,
        overPeriod,
        published: passed,
        title,
      }),
    );
    const takenByRules = sittings.some(({ published }) => published);
    posts.push({ id, title: read.title, takenAsEvent: asked?.answer?.announcesEvent ?? takenByRules, sittings });
  }
  return { posts, sources };
}

it("scores set C's development part with the rules and the saved Judgements", async () => {
  const { posts, sources } = await postsOf();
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
    '# Set C, development part: the rules, then the saved Judgement where they miss',
    '',
    'No model was asked: the answers are those of collection-c-experiments/base.json. Rates with Wilson 95% intervals.',
    '',
    ...scores.map(
      ({ policy, groups: rows }) =>
        `## ${policy}\n\n${stepTables(rows.map(({ group, steps }) => ({ label: group, steps })))}\n`,
    ),
    '## Published',
    '',
    '| Item | Start (Seoul) | Place | Title |',
    '| --- | --- | --- | --- |',
    ...published,
  ];
  mkdirSync(RESULTS, { recursive: true });
  writeFileSync(new URL('collection-c-today.json', RESULTS), JSON.stringify({ posts, scores }, null, 1));
  writeFileSync(new URL('collection-c-today.md', RESULTS), `${markdown.join('\n')}\n`);
  expect(scores).toHaveLength(POLICIES.length);
});
