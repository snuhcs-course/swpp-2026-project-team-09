/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Third held-out sample, step 2: set-c-fresh's extra.snu lists (2026-12-04) and extra.snu's default list page 1 again,
// for programmes published since. Writes extra-list.json with set-c-fresh's default and closed lists and the re-listed
// programmes they lacked under `added`.
import { readFileSync, writeFileSync } from 'node:fs';
import { load, openBrowser, scrub } from './browser.mjs';
const POOL = process.argv[2];
const saved = new Set([...readFileSync(new URL('../../../../../main-server/eval/collection/posts.yaml', import.meta.url), 'utf8').matchAll(/^- post: (\S+)/gm)].map((m) => m[1]));
const before = JSON.parse(readFileSync(new URL('../set-c-fresh/extra-list.json', import.meta.url), 'utf8'));
const read = (html) => {
  const $ = load(html);
  if ($('input[name="applyChkCdSh"]').length === 0) throw new Error('not a list page');
  return $('a.tit.ellipsis').toArray().map((a) => ({ key: /global\.write\('(\w+)'/.exec($(a).attr('onclick') ?? '')?.[1], title: $(a).text().trim().replace(/\s+/g, ' ') })).filter((x) => x.key);
};
const known = new Set([...before.default, ...before.closed].map(({ key }) => key));
const browser = await openBrowser();
const relistedAt = new Date().toISOString();
let items;
try {
  const { html } = await browser.open('https://extra.snu.ac.kr/ptfol/pgm/index.do?currentPageNo=1');
  writeFileSync(`${POOL}/lists/extra-default-1.html`, scrub(html));
  items = read(html);
} finally {
  await browser.close();
}
const added = items.filter((i) => !known.has(i.key)).map((i) => ({ ...i, page: 1 }));
const all = new Set([...known, ...added.map(({ key }) => key)]);
const unsaved = [...all].filter((key) => !saved.has(`extra-${key}`)).length;
writeFileSync(`${POOL}/extra-list.json`, JSON.stringify({ listedAt: new Date().toISOString(), relistedAt, relistedPage: 1, relistedCount: items.length, earlierListedAt: before.listedAt, earlierPages: before.pages, unsaved, default: before.default, closed: before.closed, added }, null, 1));
console.log('re-listed', items.length, 'added', added.length, 'all', all.size, 'unsaved', unsaved);
