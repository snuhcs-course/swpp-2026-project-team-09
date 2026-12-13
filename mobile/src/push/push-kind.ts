/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import type { PushKind } from '@/telemetry';

// A tapped push's kind for the usage data (P08 ticket 18), from the main server's Notification kind in its data: one of
// five fixed words, whatever the server sent. A main server before it sends no kind, which is `other`.
export function pushKind(kind: unknown): PushKind {
  if (kind === 'invitation') {
    return 'invitation';
  }
  if (kind === 'join-asked') {
    return 'join_request';
  }
  if (kind === 'holder-note') {
    return 'holder_note';
  }
  return typeof kind === 'string' && kind.startsWith('party-') ? 'party_news' : 'other';
}
