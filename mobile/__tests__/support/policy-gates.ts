/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { POLICY, POLICY_CONSENT } from '@/telemetry/policy';

// The policy's gates in the tests (P08 ticket 22). Every test starts with every gate off (`jest-setup.ts`), whatever
// the code ships. What the code ships is read from modules loaded afresh (`usage-session.unit.test.ts`).

// The gates the code ships on, and the three it ships off for a value the policy does not name.
export const SHIPPED_ON = [
  'requestId',
  'flowOutsideAssistant',
  'answerTopic',
  'questLifecycle',
  'tabs',
  'pushSent',
  'tour',
  'performance',
] as const;
export const SHIPPED_OFF = ['answerDetail', 'questMembers', 'partyStanding'] as const;

export function gatesOff(): void {
  for (const gate of Object.keys(POLICY)) {
    Object.assign(POLICY, { [gate]: false });
  }
}

// The gates as the code ships them.
export function gatesAsShipped(): void {
  gatesOff();
  for (const gate of SHIPPED_ON) {
    POLICY[gate] = true;
  }
}

// The version of the documents that names the gates' values, as the code ships it.
export const POLICY_VERSION = 3;

// For a test of the whole app, whose User agrees through the consent screen to the app's own `CONSENT_VERSION`: the
// gates release their values at `version`, so that the test holds whether the app's documents are version 2 or 3.
// Gives back the way to put the policy's version back.
export function policyNamedFrom(version: number): () => void {
  POLICY_CONSENT.version = version;
  return () => {
    POLICY_CONSENT.version = POLICY_VERSION;
  };
}
