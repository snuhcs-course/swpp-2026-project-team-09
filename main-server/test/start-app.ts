/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-09-28  Opus 5.5   prompted by TaeHyun79
 * 2026-09-29  Opus 5.5   prompted by TaeHyun79
 * 2026-09-29  Opus 5.5   prompted by fyoon46
 * 2026-10-02  Opus 5.5   prompted by TaeHyun79
 * 2026-10-03  Opus 5.5   prompted by fyoon46
 * 2026-10-04  Opus 5.5   prompted by fyoon46
 * 2026-10-17  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-22  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-22  Opus 5.5   prompted by fyoon46
 * 2026-10-31  Opus 5.5   prompted by TaeHyun79
 * 2026-11-01  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-14  Opus 5.5   prompted by TaeHyun79
 * 2026-11-15  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-20  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-24  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { DynamicModule, INestApplication, Type } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { Server } from 'node:http';
import { type Model } from '../src/assistant/adapter.js';
import { MODEL_FACTORY, type ModelFactory } from '../src/assistant/model-port.js';
import { httpAdapter } from '../src/common/http-adapter.js';
import { useJsonBodyParsers } from '../src/common/json-body-limit.js';
import { Settings } from '../src/common/settings.js';
import { FETCH_EXPO } from '../src/push/expo-push.js';
import { FETCH_SLACK } from '../src/sentry-alerts/crash-alerts.service.js';
import { USAGE_CLIENT_FACTORY, type UsageClientFactory } from '../src/usage/usage.service.js';
import { TRAVEL_PROVIDER, type TravelProvider } from '../src/travel/travel.js';
import { readFrozenTravel } from './frozen-travel.js';
import { TUTORIAL_FILE_PATH } from '../src/tutorial/tutorial-content.js';
import { FETCH_KAKAO } from '../src/walking-route/walking-route.service.js';
import { refuseExpoPush } from './expo-push.js';
import { refuseSlack } from './sentry-alerts.js';
import { refusePostHog } from './usage.js';
import { gatesOffAfresh } from './gates.js';
import { TestGoogleIdTokenVerifier } from './google.js';
import { ScriptedModel } from './scripted-model.js';
import { refuseKakao } from './walking-route.js';

// AppModule validates the settings when it is imported, so it is imported afresh after the environment is set.
// The test verifier accepts ID tokens from test/google.ts, `fetchKakao` answers in Kakao's place and `model` in the
// Assistant's model's: by default a ScriptedModel without a script, which fails every call.
// `controllers` adds controllers that exist only in the tests, such as handlers that no feature has yet, and `modules`
// modules that only the tests or the benchmark import, such as the one binding the benchmark's run observer. `travel`
// answers in the place of the real Travel Times: by default the walking table frozen before it counted the climb
// (`frozen-travel.ts`, P04 ticket 77), so that a test's numbers stay when the walking model changes; a test about the
// table passes the seed's. `tutorialFile`, when given, is read as the tutorial's content in the place of
// content/tutorial.yaml. `fetchExpo` answers in Expo's push service's place, refusing every call by
// default. `model` answers for every one of the AI's keys, unless `modelFactory` gives each key a model of its own.
// `fetchSlack` answers in the place of the crash alerts' Slack webhook, refusing every call by default.
// `posthog` makes the client that stands in for PostHog's (test/usage.ts); by default it refuses to make one.
interface StartOptions {
  fetchExpo?: typeof fetch;
  modelFactory?: ModelFactory;
  fetchSlack?: typeof fetch;
  posthog?: UsageClientFactory;
}

export async function startApp(
  settings: Partial<Record<keyof Settings, string | undefined>>,
  controllers: Type[] = [],
  fetchKakao: typeof fetch = refuseKakao,
  model: Model = new ScriptedModel().model,
  modules: (Type | DynamicModule)[] = [],
  travel?: TravelProvider,
  tutorialFile?: string,
  { fetchExpo = refuseExpoPush, modelFactory, fetchSlack = refuseSlack, posthog = refusePostHog }: StartOptions = {},
): Promise<INestApplication<Server>> {
  // Read before AppModule is imported: its ConfigModule.forRoot checks the settings as it is imported, and a refusal
  // must find `compile` waiting for it. A read between the two left it rejected with no handler (after PR 578).
  const shownTravel = travel ?? (await readFrozenTravel());
  for (const [name, value] of Object.entries(settings)) {
    vi.stubEnv(name, value);
  }
  vi.resetModules();
  const { AppModule } = await import('../src/app.module.js');
  await gatesOffAfresh();
  // Imported after AppModule, so that it is the same class AppModule registers.
  const { GoogleIdTokenVerifier } = await import('../src/auth/google-id-token.verifier.js');
  const testing = Test.createTestingModule({ imports: [AppModule, ...modules], controllers });
  testing.overrideProvider(TRAVEL_PROVIDER).useValue(shownTravel);
  if (tutorialFile !== undefined) {
    testing.overrideProvider(TUTORIAL_FILE_PATH).useValue(tutorialFile);
  }
  testing.overrideProvider(FETCH_EXPO).useValue(fetchExpo).overrideProvider(FETCH_SLACK).useValue(fetchSlack);
  testing.overrideProvider(USAGE_CLIENT_FACTORY).useValue(posthog);
  const moduleRef = await testing
    .overrideProvider(GoogleIdTokenVerifier)
    .useClass(TestGoogleIdTokenVerifier)
    .overrideProvider(FETCH_KAKAO)
    .useValue(fetchKakao)
    .overrideProvider(MODEL_FACTORY)
    .useValue(modelFactory ?? ((): Model => model))
    .compile();
  // As src/main.ts does.
  const app = moduleRef.createNestApplication<NestExpressApplication>(httpAdapter());
  useJsonBodyParsers(app);
  try {
    // On a free port, once. A server that does not listen is started and closed by supertest around each group of
    // requests, on a new port each time, and now and then a request reached something else or hung up.
    await app.listen(0, '127.0.0.1');
  } catch (error) {
    // Close what already started, such as a messaging connection that would keep retrying.
    await app.close();
    throw error;
  }
  return app;
}
