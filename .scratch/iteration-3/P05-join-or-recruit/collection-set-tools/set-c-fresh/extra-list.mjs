/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Fresh groups, step 2: the programmes of extra.snu's default list (every page) and of its closed list
// (applyChkCdSh=0003, newest first), pages 1 to 30, and further closed pages until at least NEED programmes of both lists
// are not yet in posts.yaml.
import { readFileSync, writeFileSync } from 'node:fs';
import { load, openBrowser, scrub } from './browser.mjs';
const POOL = process.argv[2];
const CLOSED_PAGES = 30;
const NEED = 250;
const saved = new Set([...readFileSync(new URL('../../../../../main-server/eval/collection/posts.yaml', import.meta.url), 'utf8').matchAll(/^- post: (\S+)/gm)].map((m) => m[1]));
const read = (html) => {
  const $ = load(html);
  if ($('input[name="applyChkCdSh"]').length === 0) throw new Error('not a list page');
  return $('a.tit.ellipsis').toArray().map((a) => ({ key: /global\.write\('(\w+)'/.exec($(a).attr('onclick') ?? '')?.[1], title: $(a).text().trim().replace(/\s+/g, ' ') })).filter((x) => x.key);
};
const browser = await openBrowser();
const lists = { default: [], closed: [] };
const unsaved = () => new Set([...lists.default, ...lists.closed].map(({ key }) => key).filter((key) => !saved.has(`extra-${key}`))).size;
const pages = { default: 0, closed: 0 };
try {
  for (const [name, suffix, lastPage] of [['default', '', 80], ['closed', '&applyChkCdSh=0003', 80]]) {
    const seen = new Set();
    for (let page = 1; page <= lastPage; page++) {
      if (name === 'closed' && page > CLOSED_PAGES && unsaved() >= NEED) break;
      const { html } = await browser.open(`https://extra.snu.ac.kr/ptfol/pgm/index.do?currentPageNo=${page}${suffix}`);
      writeFileSync(`${POOL}/lists/extra-${name}-${page}.html`, scrub(html));
      const items = read(html);
      console.log(name, page, items.length, items[0]?.key, items.at(-1)?.key, 'unsaved', unsaved());
      if (items.length === 0 || items.every((i) => seen.has(i.key))) break;
      pages[name] = page;
      for (const i of items) if (!seen.has(i.key)) { seen.add(i.key); lists[name].push({ ...i, page }); }
    }
  }
} finally {
  await browser.close();
}
writeFileSync(`${POOL}/extra-list.json`, JSON.stringify({ listedAt: new Date().toISOString(), pages, unsaved: unsaved(), ...lists }, null, 1));
console.log('default', lists.default.length, 'closed', lists.closed.length, 'unsaved', unsaved(), pages);
