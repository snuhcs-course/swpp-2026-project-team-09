/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { type INestApplication } from '@nestjs/common';
import { type LOG_POLICY } from '../src/common/logger.js';
import { type POLICY, POLICY_CONSENT_VERSION, type RunProperties } from '../src/usage/usage-events.js';
import { type StoredConsent } from '../src/users/consent.js';

// The policy's gates in the tests (P08 ticket 22). Every test starts with every gate off, whatever the code ships
// (`gates-off.ts` for the modules a test file imports, `startApp` for the ones it imports afresh): a test of the
// events as they were before the gates holds whichever version of the documents `CONSENT_VERSION` names, and a test of
// a gate turns that gate on and gives its User the consent version that names the gate's values. `asShipped` puts
// the gates as the code ships them.

type Gates = typeof POLICY;
type LogGates = typeof LOG_POLICY;

// The gates as the code ships them, kept the first time they are turned off.
let shipped: { policy: Gates; logPolicy: LogGates } | null = null;

export function allOff(policy: Gates, logPolicy: LogGates): void {
  shipped ??= { policy: { ...policy }, logPolicy: { ...logPolicy } };
  for (const gate of Object.keys(policy)) {
    Object.assign(policy, { [gate]: false });
  }
  logPolicy.flowAndSession = false;
}

export function asShipped(policy: Gates, logPolicy: LogGates): void {
  if (shipped === null) {
    throw new Error('No gate was turned off yet');
  }
  Object.assign(policy, shipped.policy);
  Object.assign(logPolicy, shipped.logPolicy);
}

// The gates of the modules as they are imported now, after `startApp` imported the server's afresh.
export async function gatesNow(): Promise<{ policy: Gates; logPolicy: LogGates }> {
  const { POLICY: policy } = await import('../src/usage/usage-events.js');
  const { LOG_POLICY: logPolicy } = await import('../src/common/logger.js');
  return { policy, logPolicy };
}

// For `startApp`, after it imported the server's modules afresh: they hold the usage data's gates as the code ships
// them, and every one is turned off again, until a test turns one on.
export async function gatesOffAfresh(): Promise<void> {
  const { policy, logPolicy } = await gatesNow();
  allOff(policy, logPolicy);
}

// An account that chose usage data under the documents that name the gates' values, and one that chose it under the
// documents before them.
export const AGREED: StoredConsent = { consentVersion: POLICY_CONSENT_VERSION, usageConsent: true };
export const AGREED_BEFORE: StoredConsent = { consentVersion: POLICY_CONSENT_VERSION - 1, usageConsent: true };

// A run's properties as `RunRecord` builds them with every gate on.
const RUN_WORDS = {
  user_messages: 2,
  total_ms: 1200,
  outcome: 'answered',
  model: 'anthropic/claude-haiku-5.5',
  via: 'openrouter',
  steps: 2,
  tool_calls: 1,
  tool_errors: 0,
  tool_ms: 300,
  finish: 'stop',
  tools: ['showOnMap'],
  input_tokens: 900,
  output_tokens: 40,
  cache_read_tokens: 800,
  cache_write_tokens: 0,
};
// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- words of the registry's shape, for a stand-in run
export const RUN = RUN_WORDS as unknown as RunProperties;

// Stores a consent version on the User's account as it is, past PUT /users/me/consent, which refuses a version the
// server has not published: the tests hold whether or not `CONSENT_VERSION` has reached the policy's version.
export async function storeConsentVersion(
  app: INestApplication,
  userId: string,
  consentVersion: number,
): Promise<void> {
  // Imported here, after `startApp`, so that it is the class the started application registered.
  const { PrismaService } = await import('../src/common/prisma.service.js');
  await app.get(PrismaService).user.update({ where: { id: userId }, data: { consentVersion } });
}

// The account agrees to the documents that name the gates' values, keeping its usage choice.
export function agreeToPolicy(app: INestApplication, userId: string): Promise<void> {
  return storeConsentVersion(app, userId, POLICY_CONSENT_VERSION);
}
