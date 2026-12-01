/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { koreaDateKey } from '@/korea-time';
import type { LibraryTransport } from './transport';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// What one check of the session found: it works, the site says it ended, or no answer said either (a timeout, a page
// that failed to load or was loaded anew under it, a reply the app cannot read).
export type SessionCheck = 'works' | 'ended' | 'unknown';

// One read through the transport, the User's own bookings for `today` (YYYYMMDD). Only the site's own "log in"
// (HTTP 999, a redirect, a page that is not JSON, a page off its screens) is `ended`.
async function checkSession(transport: LibraryTransport, today: string): Promise<SessionCheck> {
  const reply = await transport.call('getMyBookingList', { start: today, end: today });
  if (reply.ok) {
    return isRecord(reply.result) && 'bookingList' in reply.result ? 'works' : 'unknown';
  }
  return reply.error === 'sessionEnded' ? 'ended' : 'unknown';
}

// Whether the session the login left works. The login starts from the site's main page, which the site may serve
// before it sends the User to the school's login, so reaching that page is not enough. For a login no answer is no
// session. It goes around the flag, which is set only once this answers.
export async function loginWorks(transport: LibraryTransport, today: string): Promise<boolean> {
  return (await checkSession(transport, today)) === 'works';
}

// Whether a session a call found ended really did (P06-125): the page loaded afresh, which also leaves an "ended"
// page, then one check. The calls that meet "session ended" together share it. Only the site's "session ended" runs
// `ended`, once; a check with no answer keeps the session, and the next call that meets "session ended" checks again.
export function sessionConfirmer(transport: LibraryTransport, ended: () => Promise<void>): () => Promise<SessionCheck> {
  let running: Promise<SessionCheck> | null = null;
  const confirm = async (): Promise<SessionCheck> => {
    transport.reloadPage?.();
    const found = await checkSession(transport, koreaDateKey(new Date()).replaceAll('-', '')).catch(
      (): SessionCheck => 'unknown',
    );
    if (found === 'ended') {
      await ended();
    }
    return found;
  };
  return () => {
    running ??= confirm().finally(() => {
      running = null;
    });
    return running;
  };
}
