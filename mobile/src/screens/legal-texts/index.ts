/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type { LegalDocument, LegalSection } from '../legal-documents';
import { LOCATION } from './location';
import { PRIVACY } from './privacy';
import { TERMS } from './terms';

// The three documents' whole text (P08 ticket 20), each a list of parts. A sentence says what the code of the app and
// the servers does, or what the owner decided; change one with the code it describes, and raise `CONSENT_VERSION` on
// both sides with a changed text. No text holds a square bracket: a placeholder never reaches a User. A part's heading
// is unique within its document and a paragraph within its part: the legal screen keys its rows by them.
export const LEGAL_TEXTS: Record<LegalDocument, readonly LegalSection[]> = {
  terms: TERMS,
  privacy: PRIVACY,
  location: LOCATION,
};
