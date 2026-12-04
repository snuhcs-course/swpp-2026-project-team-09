/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Fresh groups, step 1: every SNU Now post the site's default list (newest first, no filter) shows, page by page, until
// at least NEED of them are not yet in posts.yaml.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(new URL('../../../../../worker-server/package.json', import.meta.url));
const { load } = require('cheerio');
const POOL = process.argv[2];
const NEED = 250;
const UA = 'SNUNow/1.0 (SNU SWPP 2026 team 9; +https://github.com/snuhcs-course/swpp-2026-project-team-09)';
const wait = () => new Promise((r) => setTimeout(r, 2000));
const saved = new Set([...readFileSync(new URL('../../../../../main-server/eval/collection/posts.yaml', import.meta.url), 'utf8').matchAll(/^- post: (\S+)/gm)].map((m) => m[1]));
const listed = new Map();
const unsaved = () => [...listed.keys()].filter((key) => !saved.has(`snu-${key}`)).length;
let lastPage = 0;
for (let page = 1; page <= 80; page++) {
  const url = `https://www.snu.ac.kr/snunow/events?page=${page}`;
  const response = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(15000) });
  const html = await response.text();
  if (!response.ok || /snucert\.snu\.ac\.kr\/waf/.test(html)) throw new Error(`blocked or ${response.status} at ${url}`);
  writeFileSync(`${POOL}/lists/snu-${page}.html`, html);
  const $ = load(html);
  const keys = [...new Set($('a[href*="bbsidx="]').toArray().map((a) => Number(/bbsidx=(\d+)/.exec($(a).attr('href'))[1])))];
  for (const key of keys) if (!listed.has(key)) listed.set(key, { key: String(key), page });
  lastPage = page;
  console.log('page', page, keys.length, keys[0], keys.at(-1), 'unsaved', unsaved());
  if (keys.length === 0 || unsaved() >= NEED) break;
  await wait();
}
const keys = [...listed.values()].toSorted((a, b) => Number(a.key) - Number(b.key));
writeFileSync(`${POOL}/snu-list.json`, JSON.stringify({ listedAt: new Date().toISOString(), pages: lastPage, unsaved: unsaved(), keys }, null, 1));
console.log('listed', keys.length, keys[0]?.key, keys.at(-1)?.key, 'unsaved', unsaved());
