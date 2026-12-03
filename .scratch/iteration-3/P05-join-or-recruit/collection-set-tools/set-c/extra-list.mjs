/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Set C, step 2: the programmes of extra.snu's default list (every page) and of its closed list (applyChkCdSh=0003,
// newest first), pages 1 to 30. Only 48 programmes are newer than the old sets' newest, PGM012002415, too few to draw
// 100 from, so the closed list's pages are a fixed range instead.
import { writeFileSync } from 'node:fs';
import { load, openBrowser, scrub } from './browser.mjs';
const POOL = process.argv[2];
const CLOSED_PAGES = 30;
const read = (html) => {
  const $ = load(html);
  if ($('input[name="applyChkCdSh"]').length === 0) throw new Error('not a list page');
  return $('a.tit.ellipsis').toArray().map((a) => ({ key: /global\.write\('(\w+)'/.exec($(a).attr('onclick') ?? '')?.[1], title: $(a).text().trim().replace(/\s+/g, ' ') })).filter((x) => x.key);
};
const browser = await openBrowser();
const lists = { default: [], closed: [] };
try {
  for (const [name, suffix, lastPage] of [['default', '', 80], ['closed', '&applyChkCdSh=0003', CLOSED_PAGES]]) {
    const seen = new Set();
    for (let page = 1; page <= lastPage; page++) {
      const { html } = await browser.open(`https://extra.snu.ac.kr/ptfol/pgm/index.do?currentPageNo=${page}${suffix}`);
      writeFileSync(`${POOL}/lists/extra-${name}-${page}.html`, scrub(html));
      const items = read(html);
      console.log(name, page, items.length, items[0]?.key, items.at(-1)?.key);
      if (items.length === 0 || items.every((i) => seen.has(i.key))) break;
      for (const i of items) if (!seen.has(i.key)) { seen.add(i.key); lists[name].push({ ...i, page }); }
    }
  }
} finally {
  await browser.close();
}
writeFileSync(`${POOL}/extra-list.json`, JSON.stringify({ listedAt: new Date().toISOString(), ...lists }, null, 1));
console.log('default', lists.default.length, 'closed', lists.closed.length);
