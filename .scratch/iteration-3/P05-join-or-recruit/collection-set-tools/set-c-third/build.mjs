/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Third held-out sample, step 5: copies the saved pages into main-server/eval/collection/posts/, appends their records
// to posts.yaml and their items to set-c.yaml (the earlier records and items stay as they are), from c-331 with
// `part: held-out-3`, in the drawn order, SNU Now first.
import { appendFileSync, copyFileSync, existsSync, readFileSync } from 'node:fs';
const POOL = process.argv[2];
const COLLECTION = new URL('../../../../../main-server/eval/collection/', import.meta.url);
const lines = (path) => readFileSync(path, 'utf8').trim().split('\n').filter(Boolean).map((line) => JSON.parse(line));
const name = ({ source, key }) => `${source === 'snu_events' ? 'snu' : 'extra'}-${key}`;
const inOrder = (entries) => ['snu_events', 'extra_snu'].flatMap((source) => entries.filter((e) => e.source === source && e.fetchedAt !== undefined).toSorted((a, b) => a.index - b.index));
const posts = inOrder(lines(`${POOL}/manifest.jsonl`)).map((e) => ({ ...e, part: 'held-out-3', post: name(e) }));
if (posts.length !== 70) throw new Error(`${posts.length} saved posts, not 70`);
const already = readFileSync(new URL('posts.yaml', COLLECTION), 'utf8');
const setC = readFileSync(new URL('set-c.yaml', COLLECTION), 'utf8');
const lastId = Math.max(...[...setC.matchAll(/^- id: c-(\d{3})$/gm)].map((m) => Number(m[1])));
if (lastId !== 330) throw new Error(`set-c.yaml ends at c-${lastId}, not c-330`);
let records = '';
for (const { post, source, key, url, fetchedAt } of posts) {
  if (new RegExp(`^- post: ${post}$`, 'm').test(already)) throw new Error(`${post} is already in posts.yaml`);
  const target = new URL(`posts/${post}.html`, COLLECTION);
  if (existsSync(target)) throw new Error(`posts/${post}.html exists`);
  copyFileSync(`${POOL}/raw/${post}.html`, target);
  records += `- post: ${post}\n  source: ${source}\n  key: '${key}'\n  url: '${url}'\n  fetchedAt: '${fetchedAt}'\n`;
}
appendFileSync(new URL('posts.yaml', COLLECTION), records);
const items = posts.map(({ post, part }, index) => `- id: c-${String(lastId + index + 1).padStart(3, '0')}\n  post: ${post}\n  part: ${part}\n`).join('');
const note = `
# Added 2026-12-04 (collection-set-tools/set-c-third/README.md): ${posts.length} posts drawn with the seed 20261205 from posts
# not saved before, a third held-out sample (\`held-out-3\`).
`;
appendFileSync(new URL('set-c.yaml', COLLECTION), note + items);
console.log('built', posts.length, `c-${lastId + 1}..c-${lastId + posts.length}`);
