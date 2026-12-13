/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Set C, step 4: the drawn posts, one request at a time and two seconds apart. SNU Now by plain requests, as the
// events collector reads it; extra.snu in the browser, as its collector does, until 100 programmes are saved. A
// programme that redirects to a sign-in is skipped and counted; nothing signs in. The firewall's block page or a held
// waiting room stops the run.
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { openBrowser, scrub, UA } from './browser.mjs';
const POOL = process.argv[2];
const draw = JSON.parse(readFileSync(`${POOL}/draw.json`, 'utf8'));
const log = (entry) => appendFileSync(`${POOL}/manifest.jsonl`, JSON.stringify(entry) + '\n');
const wait = () => new Promise((r) => setTimeout(r, 2000));
const needsSignIn = (url) => { const { hostname, pathname } = new URL(url); return hostname === 'nsso.snu.ac.kr' || pathname.startsWith('/comm/login/'); };

for (const key of draw.snu.drawn) {
  const path = `${POOL}/raw/snu-${key}.html`;
  if (existsSync(path)) continue;
  const url = `https://www.snu.ac.kr/snunow/events?md=v&bbsidx=${key}`;
  const response = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(15000) });
  const html = await response.text();
  if (/snucert\.snu\.ac\.kr\/waf/.test(html)) throw new Error(`firewall block page at ${url}`);
  if (!response.ok) { log({ source: 'snu_events', key, url, error: `status ${response.status}` }); console.log('err', key, response.status); }
  else { writeFileSync(path, html); log({ source: 'snu_events', key, url, fetchedAt: new Date().toISOString() }); console.log('ok snu', key); }
  await wait();
}

const savedExtra = () => draw.extra.order.filter((key) => existsSync(`${POOL}/raw/extra-${key}.html`)).length;
const done = new Set(existsSync(`${POOL}/manifest.jsonl`) ? readFileSync(`${POOL}/manifest.jsonl`, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)).filter((e) => e.source === 'extra_snu').map((e) => e.key) : []);
const browser = await openBrowser();
try {
  for (const key of draw.extra.order) {
    if (savedExtra() >= 100) break;
    if (done.has(key)) continue;
    const url = `https://extra.snu.ac.kr/ptfol/pgm/view.do?dataSeq=${key}`;
    const page = await browser.open(url);
    const final = page.url.replace(/&?OWASP_CSRFTOKEN=[^&]+/, '');
    if (needsSignIn(page.url)) { log({ source: 'extra_snu', key, url, final, signIn: true, at: new Date().toISOString() }); console.log('sign-in', key); }
    else if (!new URL(page.url).pathname.endsWith('/findIcmpNsbjtPgmInfo.do')) { log({ source: 'extra_snu', key, url, final, notProgramme: true, status: page.status, at: new Date().toISOString() }); console.log('other', key, final); }
    else { writeFileSync(`${POOL}/raw/extra-${key}.html`, scrub(page.html)); log({ source: 'extra_snu', key, url, final, fetchedAt: new Date().toISOString() }); console.log('ok extra', key, savedExtra()); }
  }
} finally {
  await browser.close();
}
console.log('saved extra', savedExtra());
