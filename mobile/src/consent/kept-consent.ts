/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { useEffect, useState } from 'react';
import type { Consent } from '@/api/types';
import { type Kept, keep, readKept } from '@/storage/kept';
import { allowUsage } from '@/telemetry';

// The version of the legal documents the app shows. Raised together with the main server's `CONSENT_VERSION`
// (`main-server/src/users/consent.ts`), in one pull request: a User whose account holds a lower one is asked again. 2
// named the beta test's kinds of usage data (P08 ticket 18); 3 is the three documents with their whole text (ticket 20).
export const CONSENT_VERSION = 3;

// No consent: an account that agreed to none, an answer without the field, and the phone after a sign-out.
export const NO_CONSENT: Consent = { version: null, usage: null };

// Whether the consent screen asks: the copy holds no version, or one lower than the app's.
export function consentAsked(consent: Consent): boolean {
  return consent.version === null || consent.version < CONSENT_VERSION;
}

// Whether usage data may be sent (P08 ticket 12): the copy holds the current version with usage chosen. An empty copy,
// an older version or usage not chosen is off.
export function usageChosen(consent: Consent): boolean {
  return consent.version === CONSENT_VERSION && consent.usage === true;
}

type Listener = (consent: Consent) => void;

const listeners = new Set<Listener>();

// Writes the phone's copy of the account's consent, with `more` in the same write, and tells whoever shows it. Every
// write of the copy goes through here: the sign-in, the Lobby, the consent's answer, the switch's answer, a sign-out
// and a Session's end. Usage data follows the new copy at once, before it is written.
export async function keepConsent(consent: Consent, more: Partial<Kept> = {}): Promise<void> {
  allowUsage(usageChosen(consent), consent.version);
  await keep({ ...more, consent });
  for (const listener of listeners) {
    listener(consent);
  }
}

// The phone's copy as it is now and after each write, or null until it is read.
export function useKeptConsent(): Consent | null {
  const [consent, setConsent] = useState<Consent | null>(null);
  useEffect(() => {
    let written = false;
    const listener: Listener = (kept) => {
      written = true;
      setConsent(kept);
    };
    listeners.add(listener);
    void readKept().then(
      (kept) => {
        // A write that came first holds.
        if (!written) {
          setConsent(kept.consent);
        }
      },
      () => null,
    );
    return (): void => {
      listeners.delete(listener);
    };
  }, []);
  return consent;
}
