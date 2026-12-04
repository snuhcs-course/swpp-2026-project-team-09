/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Third held-out sample, step 4: each Source's drawn order is fetched from its start, one request at a time and two
// seconds apart, until 35 pages of each are saved. SNU Now by plain requests, extra.snu in the browser, as set C's
// fetch.mjs. A page that redirects to a sign-in, answers an error or is not a programme is skipped and counted; nothing
// signs in. The firewall's block page or a held waiting room stops the run. Writes manifest.jsonl.
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { openBrowser, scrub, UA } from './browser.mjs';
const POOL = process.argv[2];
const WANT = 35;
const draw = JSON.parse(readFileSync(`${POOL}/draw.json`, 'utf8'));
const MANIFEST = `${POOL}/manifest.jsonl`;
const log = (entry) => appendFileSync(MANIFEST, JSON.stringify(entry) + '\n');
const logged = () => (existsSync(MANIFEST) ? readFileSync(MANIFEST, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);
const wait = () => new Promise((r) => setTimeout(r, 2000));
const needsSignIn = (url) => { const { hostname, pathname } = new URL(url); return hostname === 'nsso.snu.ac.kr' || pathname.startsWith('/comm/login/'); };
const savedOf = (source) => logged().filter((e) => e.source === source && e.fetchedAt !== undefined).length;

{
  const done = new Set(logged().filter((e) => e.source === 'snu_events').map((e) => e.key));
  for (const [index, key] of draw.snu.order.entries()) {
    if (savedOf('snu_events') >= WANT) break;
    if (done.has(key)) continue;
    const url = `https://www.snu.ac.kr/snunow/events?md=v&bbsidx=${key}`;
    try {
      const response = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(15000) });
      const html = await response.text();
      if (/snucert\.snu\.ac\.kr\/waf/.test(html)) throw new Error(`firewall block page at ${url}`);
      if (response.redirected) { log({ source: 'snu_events', key, index, url, final: response.url, redirected: true, at: new Date().toISOString() }); console.log('other', key, response.url); }
      else if (!response.ok) { log({ source: 'snu_events', key, index, url, error: `status ${response.status}` }); console.log('err', key, response.status); }
      else { writeFileSync(`${POOL}/raw/snu-${key}.html`, html); log({ source: 'snu_events', key, index, url, fetchedAt: new Date().toISOString() }); console.log('ok snu', key); }
    } catch (error) {
      if (String(error).includes('firewall')) throw error;
      log({ source: 'snu_events', key, index, url, error: String(error).slice(0, 200) }); console.log('err', key, String(error));
    }
    await wait();
  }
}

{
  const done = new Set(logged().filter((e) => e.source === 'extra_snu').map((e) => e.key));
  const browser = await openBrowser();
  try {
    for (const [index, key] of draw.extra.order.entries()) {
      if (savedOf('extra_snu') >= WANT) break;
      if (done.has(key)) continue;
      const url = `https://extra.snu.ac.kr/ptfol/pgm/view.do?dataSeq=${key}`;
      const page = await browser.open(url);
      const final = page.url.replace(/&?OWASP_CSRFTOKEN=[^&]+/, '');
      if (needsSignIn(page.url)) { log({ source: 'extra_snu', key, index, url, final, signIn: true, at: new Date().toISOString() }); console.log('sign-in', key); }
      else if (!new URL(page.url).pathname.endsWith('/findIcmpNsbjtPgmInfo.do')) { log({ source: 'extra_snu', key, index, url, final, notProgramme: true, status: page.status, at: new Date().toISOString() }); console.log('other', key, final); }
      else { writeFileSync(`${POOL}/raw/extra-${key}.html`, scrub(page.html)); log({ source: 'extra_snu', key, index, url, final, fetchedAt: new Date().toISOString() }); console.log('ok extra', key); }
    }
  } finally {
    await browser.close();
  }
}
console.log('saved snu', savedOf('snu_events'), 'extra', savedOf('extra_snu'));
