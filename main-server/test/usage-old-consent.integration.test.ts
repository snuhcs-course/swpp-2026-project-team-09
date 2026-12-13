/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { INestApplication } from '@nestjs/common';
import { Server } from 'node:http';
import { inject } from 'vitest';
import { CONSENT_VERSION } from '../src/users/consent.js';
import { putConsent } from './consent.js';
import { signInUser } from './friends.js';
import { ownQuest } from './quests.js';
import { startApp } from './start-app.js';
import { PostHogStub, settle, usageSettings } from './usage.js';

// An account that agreed to an earlier version of the documents, 1 before the beta test's kinds of usage data (P08
// ticket 18) or 2 before the documents' whole text (P08 ticket 20): the main server sends nothing for it until it
// agrees to the current version.

const posthog = new PostHogStub();
let app: INestApplication<Server>;

beforeAll(async () => {
  const settings = { ...inject('settings'), ...usageSettings };
  app = await startApp(settings, [], undefined, undefined, [], undefined, undefined, { posthog: posthog.clients });
});

afterAll(async () => {
  await app.close();
});

it.each([1, 2])(
  'sends nothing for an account at version %d with usage chosen, and sends once it agrees to the current version',
  async (earlier) => {
    posthog.events.length = 0;
    const user = await signInUser(app);
    await putConsent(app, user.accessToken, { version: earlier, usage: true }).expect(204);

    await ownQuest(app, user);
    await settle();
    expect(posthog.events).toEqual([]);

    await putConsent(app, user.accessToken, { version: CONSENT_VERSION, usage: true }).expect(204);
    await ownQuest(app, user);
    await vi.waitFor(() => {
      expect(posthog.of(user.id)).toHaveLength(1);
    });
    expect(posthog.of(user.id)).toMatchObject([{ event: 'party_creation_completed' }]);
  },
);
