/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Fresh groups, step 5 (group D): each Source's drawn order continues after group T's last fetched page, fetched as
// fetch.mjs does, and keeps a post only when the description the worker's parser reads of it names a participant
// selection. Stops at 15 kept or 150 fetched per Source. Every fetched key goes to scan.jsonl, the kept ones also to
// manifest-d.jsonl. No labelled places are read: the description does not depend on them. Run with
// scan.vitest.config.ts from main-server, the pool folder in FRESH_POOL.
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { readPost, workerParsers } from '../../../../../main-server/eval/collection/read-post.ts';
// @ts-expect-error -- a plain script beside this one
import { openBrowser, scrub, UA } from './browser.mjs';

const POOL = String(process.env.FRESH_POOL);
const KEEP = 15;
const MAX_FETCHED = 150;
const WORDS = /선발|선정|심사|면접|면담|합격|screening|selected|interview/giu;
type Source = 'snu_events' | 'extra_snu';
interface Entry {
  source: Source;
  key: string;
  index: number;
  url: string;
  fetchedAt?: string;
  [field: string]: unknown;
}
const lines = (path: string): Entry[] =>
  existsSync(path)
    ? readFileSync(path, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l) as Entry)
    : [];
const wait = () => new Promise((r) => setTimeout(r, 2000));
const needsSignIn = (url: string) => {
  const { hostname, pathname } = new URL(url);
  return hostname === 'nsso.snu.ac.kr' || pathname.startsWith('/comm/login/');
};

it('scans group D', async () => {
  const parsers = await workerParsers();
  const draw = JSON.parse(readFileSync(`${POOL}/draw.json`, 'utf8')) as { snu: { order: string[] }; extra: { order: string[] } };
  const groupT = lines(`${POOL}/manifest-t.jsonl`);
  const SCAN = `${POOL}/scan.jsonl`;
  const log = (entry: Entry) => {
    appendFileSync(SCAN, JSON.stringify(entry) + '\n');
    if (entry.kept === true) appendFileSync(`${POOL}/manifest-d.jsonl`, JSON.stringify(entry) + '\n');
  };
  const matches = (source: Source, key: string, html: string, fetchedAt: string) => {
    const post = `${source === 'snu_events' ? 'snu' : 'extra'}-${key}`;
    const read = readPost({ post, source, key, fetchedAt: new Date(fetchedAt) }, html, parsers, []);
    return [...new Set([...read.description.matchAll(WORDS)].map((m) => m[0]))];
  };
  const browser = await openBrowser();
  try {
    for (const [source, order] of [
      ['snu_events', draw.snu.order],
      ['extra_snu', draw.extra.order],
    ] as [Source, string[]][]) {
      const tKeys = new Set(groupT.filter((e) => e.source === source).map((e) => e.key));
      const start = Math.max(...groupT.filter((e) => e.source === source).map((e) => e.index)) + 1;
      const scanned = () => lines(SCAN).filter((e) => e.source === source);
      for (const [index, key] of order.entries()) {
        if (index < start || tKeys.has(key)) continue;
        const done = scanned();
        if (done.filter((e) => e.kept === true).length >= KEEP || done.length >= MAX_FETCHED) break;
        if (done.some((e) => e.key === key)) continue;
        let html: string | null = null;
        let entry: Entry;
        if (source === 'snu_events') {
          const url = `https://www.snu.ac.kr/snunow/events?md=v&bbsidx=${key}`;
          try {
            const response = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(15000) });
            const text = await response.text();
            if (/snucert\.snu\.ac\.kr\/waf/u.test(text)) throw new Error(`firewall block page at ${url}`);
            if (response.ok) {
              html = text;
              entry = { source, key, index, url, fetchedAt: new Date().toISOString() };
            } else entry = { source, key, index, url, error: `status ${response.status}` };
          } catch (error) {
            if (String(error).includes('firewall')) throw error;
            entry = { source, key, index, url, error: String(error).slice(0, 200) };
          }
          await wait();
        } else {
          const url = `https://extra.snu.ac.kr/ptfol/pgm/view.do?dataSeq=${key}`;
          const page = (await browser.open(url)) as { url: string; status: number | null; html: string };
          const final = page.url.replace(/&?OWASP_CSRFTOKEN=[^&]+/u, '');
          if (needsSignIn(page.url)) entry = { source, key, index, url, final, signIn: true, at: new Date().toISOString() };
          else if (!new URL(page.url).pathname.endsWith('/findIcmpNsbjtPgmInfo.do'))
            entry = { source, key, index, url, final, notProgramme: true, status: page.status, at: new Date().toISOString() };
          else {
            html = scrub(page.html) as string;
            entry = { source, key, index, url, final, fetchedAt: new Date().toISOString() };
          }
        }
        if (html !== null && entry.fetchedAt !== undefined) {
          writeFileSync(`${POOL}/raw/${source === 'snu_events' ? 'snu' : 'extra'}-${key}.html`, html);
          try {
            const words = matches(source, key, html, entry.fetchedAt);
            entry = { ...entry, words, kept: words.length > 0 };
          } catch (error) {
            entry = { ...entry, unreadable: String(error).slice(0, 200), words: [], kept: false };
          }
        }
        log(entry);
        console.log(source, key, entry.kept ?? 'skipped', (entry.words as string[] | undefined)?.join(',') ?? '');
      }
    }
  } finally {
    await browser.close();
  }
});
