/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Set C, step 6: copies the saved pages into main-server/eval/collection/posts/, appends their records to posts.yaml
// (the earlier records stay as they are) and writes set-c.yaml: SNU Now in the drawn order, then extra.snu in the order
// fetched.
import { appendFileSync, copyFileSync, readFileSync, writeFileSync } from 'node:fs';
const POOL = process.argv[2];
const COLLECTION = new URL('../../../../../main-server/eval/collection/', import.meta.url);
const draw = JSON.parse(readFileSync(`${POOL}/draw.json`, 'utf8'));
const manifest = readFileSync(`${POOL}/manifest.jsonl`, 'utf8').trim().split('\n').map((line) => JSON.parse(line));
const fetched = (source) => manifest.filter((entry) => entry.source === source && entry.fetchedAt !== undefined);
const snu = new Map(fetched('snu_events').map((entry) => [entry.key, entry]));
const posts = [
  ...draw.snu.drawn.map((key) => ({ ...snu.get(key), post: `snu-${key}` })),
  ...fetched('extra_snu').map((entry) => ({ ...entry, post: `extra-${entry.key}` })),
];
if (posts.length !== 200 || posts.some(({ fetchedAt }) => fetchedAt === undefined)) throw new Error('not 200 saved posts');
let records = '';
for (const { post, source, key, url, fetchedAt } of posts) {
  copyFileSync(`${POOL}/raw/${post}.html`, new URL(`posts/${post}.html`, COLLECTION));
  records += `- post: ${post}\n  source: ${source}\n  key: '${key}'\n  url: '${url}'\n  fetchedAt: '${fetchedAt}'\n`;
}
appendFileSync(new URL('posts.yaml', COLLECTION), records);
const header = `################################################################################
# AI-generated with Claude
#
# 2026-12-03  Opus 5.5   prompted by fyoon46
################################################################################

# Set C: 100 posts of each Source drawn at random with the seed ${draw.seed}, whatever the rules read of them. How they
# were listed and drawn is in README.md. No answers here: those go in labels/.
`;
const items = posts.map(({ post }, index) => `- id: c-${String(index + 1).padStart(3, '0')}\n  post: ${post}\n`).join('');
writeFileSync(new URL('set-c.yaml', COLLECTION), header + items);
console.log('built', posts.length);
