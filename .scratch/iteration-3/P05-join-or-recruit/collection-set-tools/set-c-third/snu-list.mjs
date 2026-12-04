/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Third held-out sample, step 1: set-c-fresh's SNU Now list (2026-12-04) and SNU Now's default list (newest first, no
// filter) pages 1 to 3 again, for posts published since. Writes snu-list.json: every key of both, with `new` on the keys
// only the re-listing found.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(new URL('../../../../../worker-server/package.json', import.meta.url));
const { load } = require('cheerio');
const POOL = process.argv[2];
const PAGES = 3;
const UA = 'SNUNow/1.0 (SNU SWPP 2026 team 9; +https://github.com/snuhcs-course/swpp-2026-project-team-09)';
const wait = () => new Promise((r) => setTimeout(r, 2000));
const saved = new Set([...readFileSync(new URL('../../../../../main-server/eval/collection/posts.yaml', import.meta.url), 'utf8').matchAll(/^- post: (\S+)/gm)].map((m) => m[1]));
const before = JSON.parse(readFileSync(new URL('../set-c-fresh/snu-list.json', import.meta.url), 'utf8'));
const listed = new Map(before.keys.map((k) => [k.key, k]));
const firstAt = new Date().toISOString();
for (let page = 1; page <= PAGES; page++) {
  const url = `https://www.snu.ac.kr/snunow/events?page=${page}`;
  const response = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(15000) });
  const html = await response.text();
  if (!response.ok || /snucert\.snu\.ac\.kr\/waf/.test(html)) throw new Error(`blocked or ${response.status} at ${url}`);
  writeFileSync(`${POOL}/lists/snu-${page}.html`, html);
  const $ = load(html);
  const keys = [...new Set($('a[href*="bbsidx="]').toArray().map((a) => Number(/bbsidx=(\d+)/.exec($(a).attr('href'))[1])))];
  for (const key of keys) if (!listed.has(String(key))) listed.set(String(key), { key: String(key), page, new: true });
  console.log('page', page, keys.length, keys[0], keys.at(-1));
  if (page < PAGES) await wait();
}
const keys = [...listed.values()].toSorted((a, b) => Number(a.key) - Number(b.key));
const unsaved = keys.filter(({ key }) => !saved.has(`snu-${key}`)).length;
writeFileSync(`${POOL}/snu-list.json`, JSON.stringify({ listedAt: new Date().toISOString(), relistedFrom: firstAt, relistedPages: PAGES, earlierListedAt: before.listedAt, earlierPages: before.pages, added: keys.filter((k) => k.new).length, unsaved, keys }, null, 1));
console.log('listed', keys.length, 'added', keys.filter((k) => k.new).length, 'unsaved', unsaved);
