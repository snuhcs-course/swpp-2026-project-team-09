/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { openBrowserAsync } from 'expo-web-browser';

// Opens a site in the phone's browser; a failure to open leaves the screen as it is. Only a web address opens.
export function openSite(url: string): void {
  if (/^https?:\/\//iu.test(url)) {
    void openBrowserAsync(url).catch(() => null);
  }
}
