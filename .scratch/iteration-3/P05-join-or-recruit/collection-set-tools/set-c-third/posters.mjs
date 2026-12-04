/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Sonnet 5.5 prompted by fyoon46
 ******************************************************************************/

// Set C, third sample (for c-347 onward): same as step 13: the poster images of the posts whose labels say `poster: unread` (and c-105), only those the saved
// pages reference, one request at a time and two seconds apart. SNU Now attachments by plain requests; extra.snu images
// in the browser, after opening the programme's page so that the request carries its session. Stops on a block page.
// Writes main-server/eval/collection/posters/ and appends to posters.yaml. Usage: node posters.mjs <items file: "id file" lines>
import { createRequire } from 'node:module';
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { openBrowser, UA } from './browser.mjs';
const require = createRequire(new URL('../../../../../main-server/package.json', import.meta.url));
const { stringify } = require('yaml');
const COLLECTION = new URL('../../../../../main-server/eval/collection/', import.meta.url);
mkdirSync(new URL('posters/', COLLECTION), { recursive: true });
const wait = () => new Promise((r) => setTimeout(r, 2000));
const EXTENSIONS = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif', 'image/webp': 'webp' };
const items = readFileSync(process.argv[2], 'utf8').trim().split('\n').map((line) => line.split(' '));
const records = [];
const save = (id, post, index, url, type, body) => {
  const extension = EXTENSIONS[type.split(';')[0].trim()];
  if (extension === undefined) throw new Error(`${url} answered ${type}, not an image`);
  const file = `posters/${post}-${index}.${extension}`;
  writeFileSync(new URL(file, COLLECTION), body);
  records.push({ id, post, file, url, fetchedAt: new Date().toISOString(), bytes: body.length });
  console.log('ok', file, body.length);
};
const pageOf = (file) => readFileSync(new URL(file, COLLECTION), 'utf8');

for (const [id, file] of items.filter(([, file]) => file.includes('/snu-'))) {
  const post = file.slice(6, -5);
  const links = [...pageOf(file).matchAll(/href="(\/snunow\/events\?md=down[^"]+)"><span class="filename">([^<]+)/g)].filter(([, , name]) => /\.(jpe?g|png|gif|webp)$/i.test(name.trim()));
  for (const [index, [, path]] of links.entries()) {
    const url = `https://www.snu.ac.kr${path.replaceAll('&amp;', '&')}`;
    // The site serves an attachment only to a request that comes from its post.
    const referer = `https://www.snu.ac.kr/snunow/events?md=v&bbsidx=${post.slice(4)}`;
    const response = await fetch(url, { headers: { 'User-Agent': UA, Referer: referer }, signal: AbortSignal.timeout(30000) });
    const body = Buffer.from(await response.arrayBuffer());
    if (!response.ok || body.subarray(0, 2000).toString().includes('snucert.snu.ac.kr')) throw new Error(`blocked or ${response.status} at ${url}`);
    save(id, post, index + 1, url, response.headers.get('content-type') ?? '', body);
    await wait();
  }
}

const browser = await openBrowser();
try {
  for (const [id, file] of items.filter(([, file]) => file.includes('/extra-'))) {
    const post = file.slice(6, -5);
    await browser.open(`https://extra.snu.ac.kr/ptfol/pgm/view.do?dataSeq=${post.slice(6)}`);
    const paths = [...pageOf(file).matchAll(/src="(\/comm\/cmfile\/download\.do[^"]+)"/g)].map(([, path]) => path.replaceAll('&amp;', '&'));
    for (const [index, path] of paths.entries()) {
      await wait();
      const url = `https://extra.snu.ac.kr${path}`;
      const response = await browser.request(url);
      save(id, post, index + 1, url, response.type, response.body);
    }
  }
} finally {
  await browser.close();
}
// Appends only: the existing records of posters.yaml stay as they are.
appendFileSync(new URL('posters.yaml', COLLECTION), stringify(records));
console.log('posters', records.length);
