/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Third held-out sample, step 6, as set-c-fresh's packets.mjs, plus index.tsv (id, Source, key, title): one plain-text packet per post
// for the labelling agents: the page's text as the worker's parser reads
// it (rules.run.ts's output), the SNU Now header date, when it was fetched, and how many images the body has, which
// the agents cannot read. Usage: node packets.mjs <rules.json> <out folder>
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(new URL('../../../../../worker-server/package.json', import.meta.url));
const { load } = require('cheerio');
const [rulesPath, out] = process.argv.slice(2);
const COLLECTION = new URL('../../../../../main-server/eval/collection/', import.meta.url);
const posts = new Map([...readFileSync(new URL('posts.yaml', COLLECTION), 'utf8').matchAll(/- post: (\S+)\n  source: \S+\n  key: '\S+'\n  url: '(\S+)'\n  fetchedAt: '(\S+)'/g)].map((m) => [m[1], { url: m[2], fetchedAt: m[3] }]));
mkdirSync(out, { recursive: true });
const rows = JSON.parse(readFileSync(rulesPath, 'utf8'));
writeFileSync(`${out}/index.tsv`, ['id\tsource\tkey\ttitle', ...rows.map((row) => [row.id, row.source, row.post.replace(/^(snu|extra)-/, ''), row.title ?? row.unreadable].join('\t'))].join('\n') + '\n');
for (const row of rows) {
  if (row.unreadable !== undefined) throw new Error(`${row.id} is unreadable: ${row.unreadable}`);
  const html = readFileSync(new URL(`posts/${row.post}.html`, COLLECTION), 'utf8');
  const $ = load(html);
  const { url, fetchedAt } = posts.get(row.post);
  let header = '';
  let images = 0;
  let attachments = [];
  if (row.source === 'snu_events') {
    header = $('.board-view .header .date').text().replace(/\s+/g, ' ').trim();
    images = $('.board-view .content img').length;
    attachments = $('.board-view .download .filename').toArray().map((a) => $(a).clone().children().remove().end().text().trim());
  } else {
    images = $('img[src*="/comm/cmfile/download.do"]').length;
  }
  const seoul = new Date(Date.parse(fetchedAt) + 9 * 3600 * 1000).toISOString().slice(0, 16).replace('T', ' ');
  const text = [
    `id: ${row.id}`,
    `post: ${row.post} (${row.source})`,
    `url: ${url}`,
    `file: posts/${row.post}.html`,
    `fetched: ${seoul} KST`,
    `title: ${row.title}`,
    ...(header === '' ? [] : [`header date: ${header}`]),
    `images in the body (not readable here): ${images}`,
    ...(attachments.length === 0 ? [] : [`attachments (not readable here): ${attachments.join(' | ')}`]),
    '--- text ---',
    row.description,
  ].join('\n');
  writeFileSync(`${out}/${row.id}.txt`, text + '\n');
}
console.log('packets written');
