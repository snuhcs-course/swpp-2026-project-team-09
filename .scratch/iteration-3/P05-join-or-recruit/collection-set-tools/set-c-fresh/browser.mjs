/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// The browser as the worker's launchChromium opens pages (worker-server/src/common/chromium.ts), two seconds apart.
import { createRequire } from 'node:module';
const require = createRequire(new URL('../../../../../worker-server/package.json', import.meta.url));
export const { load } = require('cheerio');
const { chromium } = require('playwright');
export const UA = 'SNUNow/1.0 (SNU SWPP 2026 team 9; +https://github.com/snuhcs-course/swpp-2026-project-team-09)';
const NOT_LOADED = new Set(['image', 'media', 'font']);
export const scrub = (h) => h.replace(/(OWASP_CSRFTOKEN(?:"\s+(?:content|value)="|=))[0-9a-f-]{36}/g, '$1REMOVED');

export async function openBrowser() {
  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'], executablePath: process.env.CHROMIUM_PATH });
  const context = await browser.newContext({ userAgent: UA, locale: 'ko-KR' });
  await context.route('**/*', (route) => (NOT_LOADED.has(route.request().resourceType()) ? route.abort() : route.continue()));
  const page = await context.newPage();
  let opened = false;
  return {
    open: async (url) => {
      if (opened) await new Promise((r) => setTimeout(r, 2000));
      opened = true;
      const response = await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
      await page.waitForTimeout(500);
      const final = page.url();
      if (new URL(final).hostname === 'snucert.snu.ac.kr') throw new Error(`firewall block page at ${url}`);
      if (/wait\.jsp/.test(final)) throw new Error(`waiting room still holds ${url}`);
      return { url: final, status: response?.status() ?? null, html: await page.content() };
    },
    // A file the page references, asked for with the page's cookies.
    request: async (url) => {
      const response = await context.request.get(url, { timeout: 60000 });
      const type = response.headers()['content-type'] ?? '';
      if (!response.ok() || !type.startsWith('image/')) throw new Error(`${url} answered ${response.status()} ${type}`);
      return { type, body: await response.body() };
    },
    close: () => browser.close(),
  };
}
