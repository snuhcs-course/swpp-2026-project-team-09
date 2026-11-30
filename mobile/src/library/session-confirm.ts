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

// Whether the session the login left works: one read through the transport, the User's own bookings for `today`
// (YYYYMMDD), answers with the site's JSON. The login starts from the site's main page, which the site may serve
// before it sends the User to the school's login, so reaching that page is not enough. The site's "log in" (HTTP 999,
// a redirect, a page that is not JSON) or any other failure is no session. It goes around the flag, which is set only
// once this answers.
export async function loginWorks(transport: LibraryTransport, today: string): Promise<boolean> {
  const reply = await transport.call('getMyBookingList', { start: today, end: today });
  return reply.ok && isRecord(reply.result) && 'bookingList' in reply.result;
}

// Whether a session a call found ended really did (P06-125): the page loaded afresh, which also leaves an "ended"
// page, then the login's check. The calls that meet "session ended" together share one check, and `ended` runs once
// when it fails.
export function sessionConfirmer(transport: LibraryTransport, ended: () => Promise<void>): () => Promise<boolean> {
  let running: Promise<boolean> | null = null;
  const confirm = async (): Promise<boolean> => {
    transport.reloadPage?.();
    const works = await loginWorks(transport, koreaDateKey(new Date()).replaceAll('-', '')).catch(() => false);
    if (!works) {
      await ended();
    }
    return works;
  };
  return () => {
    running ??= confirm().finally(() => {
      running = null;
    });
    return running;
  };
}
