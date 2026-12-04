/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Set C, step 1: every SNU Now post the site's default list (newest first, no filter) lists above the old sets' newest
// post, 178454. Reads pages until one lists only older posts.
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const require = createRequire(new URL('../../../../../worker-server/package.json', import.meta.url));
const { load } = require('cheerio');
const POOL = process.argv[2];
const ABOVE = 178454;
const UA = 'SNUNow/1.0 (SNU SWPP 2026 team 9; +https://github.com/snuhcs-course/swpp-2026-project-team-09)';
const wait = () => new Promise((r) => setTimeout(r, 2000));
const listed = new Map();
for (let page = 1; page <= 60; page++) {
  const url = `https://www.snu.ac.kr/snunow/events?page=${page}`;
  const response = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(15000) });
  const html = await response.text();
  if (!response.ok || /snucert\.snu\.ac\.kr\/waf/.test(html)) throw new Error(`blocked or ${response.status} at ${url}`);
  writeFileSync(`${POOL}/lists/snu-${page}.html`, html);
  const $ = load(html);
  const keys = [...new Set($('a[href*="bbsidx="]').toArray().map((a) => Number(/bbsidx=(\d+)/.exec($(a).attr('href'))[1])))];
  for (const key of keys) if (key > ABOVE) listed.set(key, { key: String(key), page });
  console.log('page', page, keys.length, keys[0], keys.at(-1));
  await wait();
  if (keys.length === 0 || keys.every((key) => key <= ABOVE)) break;
}
const keys = [...listed.values()].toSorted((a, b) => Number(a.key) - Number(b.key));
writeFileSync(`${POOL}/snu-list.json`, JSON.stringify({ listedAt: new Date().toISOString(), above: ABOVE, keys }, null, 1));
console.log('listed', keys.length, keys[0]?.key, keys.at(-1)?.key);
