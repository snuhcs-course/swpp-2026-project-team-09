/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { type LOG_POLICY as LogPolicy } from '../src/common/logger.js';
import {
  type Gate,
  POLICY,
  policyAgreed,
  released,
  releasedProperties,
  type UsageValue,
} from '../src/usage/usage-events.js';
import { type StoredConsent } from '../src/users/consent.js';
import { AGREED, AGREED_BEFORE, RUN } from './gates.js';

// The gates of the usage data and the consent version that releases them (P08 ticket 22): what the code ships, the
// one rule (`released`), and what it leaves of an event (`releasedProperties`). UsageService applying it is
// `usage-gates-service.unit.test.ts`; the started server's side is `usage-consent-version.integration.test.ts`.

const REQUEST = 'c0ffee00-0000-4000-8000-000000000001';
const CONTEXT = '0b7d1f5e-3c2a-4f6b-9d8e-1a2b3c4d5e6f';
const SESSION = '0193a5c1-7d2e-7a4b-8c3d-5e6f7a8b9c0d';
const RELEASE = 'snunow/app/26.12.06-1';
const NEVER_AGREED: StoredConsent = { consentVersion: null, usageConsent: null };

// The gates this pull request turns on, and the two it leaves off for a value the policy does not name.
const ON: Gate[] = [
  'requestId',
  'tokens',
  'toolNames',
  'runModel',
  'runSteps',
  'accountAge',
  'questLifecycle',
  'pushSent',
];
const OFF: Gate[] = ['questMembers', 'pushDevices'];

// What of a run the main line sends, with the request's ties.
const RUN_BEFORE = ['outcome', 'total_ms', 'user_messages'];
const TIES_BEFORE = ['app_release', 'context_id', 'session_id'];

function turnOn(...gates: Gate[]): void {
  for (const gate of gates) {
    POLICY[gate] = true;
  }
}

afterEach(() => {
  for (const gate of [...ON, ...OFF]) {
    POLICY[gate] = false;
  }
  vi.restoreAllMocks();
});

describe('The gates as the code ships them', () => {
  it('are on for every value the policy of consent version 3 names, and off for the two it does not', async () => {
    // The modules imported afresh: every test file starts with the gates turned off (gates-off.ts).
    vi.resetModules();
    const { POLICY: shipped, POLICY_CONSENT_VERSION: version } = await import('../src/usage/usage-events.js');
    const logger: { LOG_POLICY: typeof LogPolicy } = await import('../src/common/logger.js');

    expect(shipped).toEqual({
      requestId: true,
      tokens: true,
      toolNames: true,
      runModel: true,
      runSteps: true,
      accountAge: true,
      questLifecycle: true,
      questMembers: false,
      pushSent: true,
      pushDevices: false,
    });
    expect(logger.LOG_POLICY).toEqual({ flowAndSession: true });
    expect(version).toBe(3);
  });

  it('are off in a test until it turns one on', () => {
    expect(Object.values(POLICY)).toEqual(Object.values(POLICY).map(() => false));
  });
});

describe('released: a gate, the usage choice and the consent version', () => {
  it.each([
    ['usage chosen under the version that names the values', { consentVersion: 3, usageConsent: true }, true],
    ['usage chosen under a later version', { consentVersion: 4, usageConsent: true }, true],
    ['usage chosen under version 2', { consentVersion: 2, usageConsent: true }, false],
    ['usage chosen under version 1', { consentVersion: 1, usageConsent: true }, false],
    ['usage not chosen under version 3', { consentVersion: 3, usageConsent: false }, false],
    ['no choice under version 3', { consentVersion: 3, usageConsent: null }, false],
    ['an account that agreed to nothing', NEVER_AGREED, false],
  ])('%s → %s', (_case, consent, agreed) => {
    turnOn('requestId');

    expect(policyAgreed(consent)).toBe(agreed);
    expect(released('requestId', consent)).toBe(agreed);
  });

  it('a gate that is off releases nothing, whatever the consent', () => {
    expect(released('requestId', AGREED)).toBe(false);
  });
});

const tied: Record<string, UsageValue> = {
  context_id: CONTEXT,
  session_id: SESSION,
  app_release: RELEASE,
  request_id: REQUEST,
};

describe('releasedProperties, of a run', () => {
  it('with every gate on and the consent that names them → every value of a run and the request id', () => {
    turnOn(...ON);

    expect(releasedProperties('assistant_run_completed', { ...RUN, ...tied }, AGREED)).toEqual({ ...RUN, ...tied });
  });

  it('with every gate on and the consent before it → what the main line sends, and nothing of a gate', () => {
    turnOn(...ON, ...OFF);

    const sent = releasedProperties('assistant_run_completed', { ...RUN, ...tied }, AGREED_BEFORE);

    expect(Object.keys(sent ?? {}).toSorted()).toEqual([...RUN_BEFORE, ...TIES_BEFORE].toSorted());
  });

  it.each([
    ['tokens', ['input_tokens', 'output_tokens', 'cache_read_tokens', 'cache_write_tokens']],
    ['toolNames', ['tools']],
    ['runModel', ['model', 'via']],
    ['runSteps', ['steps', 'tool_calls', 'tool_errors', 'tool_ms', 'finish']],
    ['requestId', ['request_id']],
  ] as const)('%s alone releases %j', (gate, names) => {
    turnOn(gate);

    const sent = releasedProperties('assistant_run_completed', { ...RUN, ...tied }, AGREED);

    expect(Object.keys(sent ?? {}).toSorted()).toEqual([...RUN_BEFORE, ...TIES_BEFORE, ...names].toSorted());
  });
});

describe('releasedProperties, of the events with a gate of their own', () => {
  it('leaves an event with no gate as it is, without the request id while its gate holds it', () => {
    const before = { answer: 'approved', minutes: 3, context_id: CONTEXT, session_id: SESSION, app_release: RELEASE };
    const answered = { ...before, request_id: REQUEST };

    expect(releasedProperties('party_join_answered', answered, AGREED)).toEqual(before);
    expect(releasedProperties('party_join_answered', answered, AGREED_BEFORE)).toEqual(before);
  });

  it('holds quest_changed whole until its gate is on and the consent names it', () => {
    const changed = { change: 'done', party: true, hours_since_made: 2 };

    expect(releasedProperties('quest_changed', changed, AGREED)).toBeNull();
    turnOn('questLifecycle');
    expect(releasedProperties('quest_changed', changed, AGREED_BEFORE)).toBeNull();
    expect(releasedProperties('quest_changed', changed, AGREED)).toEqual(changed);
  });

  it("holds a member's removal behind its own gate too, which the code ships off", () => {
    const removed = { change: 'removed', party: true, hours_since_made: 2 };
    turnOn('questLifecycle');

    expect(releasedProperties('quest_changed', removed, AGREED)).toBeNull();
    turnOn('questMembers');
    expect(releasedProperties('quest_changed', removed, AGREED)).toEqual(removed);
    expect(releasedProperties('quest_changed', removed, AGREED_BEFORE)).toBeNull();
  });

  it("holds push_sent whole behind its gate, and its count of devices behind that count's own, which the code ships off", () => {
    const pushed = { kind: 'invitation', devices: 1, delivered: true, push_id: REQUEST };
    const { devices: _held, ...named } = pushed;

    expect(releasedProperties('push_sent', pushed, AGREED)).toBeNull();
    turnOn('pushSent');
    expect(releasedProperties('push_sent', pushed, AGREED_BEFORE)).toBeNull();
    expect(releasedProperties('push_sent', pushed, AGREED)).toEqual(named);
    turnOn('pushDevices');
    expect(releasedProperties('push_sent', pushed, AGREED)).toEqual(pushed);
  });
});
