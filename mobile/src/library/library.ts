/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-01  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { asksMainServer } from '@/api/servers';
import { mockLibraryTransport } from '@/api/mock/library-transport';
import { createLibraryClient, type LibraryClient } from './client';
import { markLibraryLoggedIn } from './flag';
import { HiddenViewTransport } from './hidden-transport';

// The app's one hidden web view transport, which the view at the app's root feeds, and the client over it.
export const hiddenTransport = new HiddenViewTransport();

// The mock build keeps its bookings on the phone and starts logged in (A04 ticket 11); the tests bring a fake library
// of their own through the hidden view, so they never use it. Only where there is a window: `eas update` also renders
// the web in Node, where the phone's storage throws, and a rejection left unhandled there ends the export (P06 ticket
// 69).
const MOCK_BOOKINGS = !asksMainServer() && process.env.NODE_ENV !== 'test';
// A failure of the phone's storage leaves the mock logged out.
function startMockLoggedIn(): void {
  void markLibraryLoggedIn().catch(() => null);
}
if (MOCK_BOOKINGS && typeof window !== 'undefined') {
  startMockLoggedIn();
}

export const library: LibraryClient = createLibraryClient(
  MOCK_BOOKINGS ? mockLibraryTransport(hiddenTransport) : hiddenTransport,
);
