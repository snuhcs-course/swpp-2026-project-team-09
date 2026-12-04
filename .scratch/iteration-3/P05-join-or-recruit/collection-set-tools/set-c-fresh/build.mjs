/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Fresh groups, step 6: copies the saved pages of groups T and D into main-server/eval/collection/posts/, appends their
// records to posts.yaml and their items to set-c.yaml (the earlier records and items stay as they are): group T from
// c-201 with `part: held-out-fresh`, then group D with `part: development`, each in the drawn order, SNU Now first.
import { appendFileSync, copyFileSync, existsSync, readFileSync } from 'node:fs';
const POOL = process.argv[2];
const COLLECTION = new URL('../../../../../main-server/eval/collection/', import.meta.url);
const lines = (path) => readFileSync(path, 'utf8').trim().split('\n').filter(Boolean).map((line) => JSON.parse(line));
const name = ({ source, key }) => `${source === 'snu_events' ? 'snu' : 'extra'}-${key}`;
const inOrder = (entries) => ['snu_events', 'extra_snu'].flatMap((source) => entries.filter((e) => e.source === source && e.fetchedAt !== undefined).toSorted((a, b) => a.index - b.index));
const groupT = inOrder(lines(`${POOL}/manifest-t.jsonl`)).map((e) => ({ ...e, part: 'held-out-fresh' }));
const groupD = inOrder(lines(`${POOL}/manifest-d.jsonl`)).map((e) => ({ ...e, part: 'development' }));
if (groupT.length !== 100) throw new Error(`group T has ${groupT.length} saved posts, not 100`);
const posts = [...groupT, ...groupD].map((e) => ({ ...e, post: name(e) }));
const already = readFileSync(new URL('posts.yaml', COLLECTION), 'utf8');
const setC = readFileSync(new URL('set-c.yaml', COLLECTION), 'utf8');
const lastId = Math.max(...[...setC.matchAll(/^- id: c-(\d{3})$/gm)].map((m) => Number(m[1])));
if (lastId !== 200) throw new Error(`set-c.yaml ends at c-${lastId}, not c-200`);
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
# Added 2026-12-04 (collection-set-tools/set-c-fresh/README.md): ${groupT.length} posts drawn with the seed 20261204 from posts
# not saved before, held out afresh (\`held-out-fresh\`), then ${groupD.length} more from the same draw whose text names a
# participant selection, for development.
`;
appendFileSync(new URL('set-c.yaml', COLLECTION), note + items);
console.log('built T', groupT.length, `c-201..c-${200 + groupT.length}`, 'D', groupD.length, `c-${201 + groupT.length}..c-${200 + posts.length}`);
