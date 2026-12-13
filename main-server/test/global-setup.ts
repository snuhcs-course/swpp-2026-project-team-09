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
 * 2026-10-18  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-31  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-01  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-02  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-20  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-23  Opus 5.5   prompted by TaeHyun79
 * 2026-11-24  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { TestProject } from 'vitest/node';
import { Settings } from '../src/common/settings.js';
import {
  keepTemplate,
  mainDatabaseUrl,
  migrate,
  redisSettings,
  seed,
  startPostgres,
  startRedis,
} from './containers.js';
import { es256KeyPair } from './keys.js';

type SettingValues = Record<keyof Settings, string>;

declare module 'vitest' {
  export interface ProvidedContext {
    settings: SettingValues;
  }
}

// Two, as for a development build and the demo build.
const ANDROID_CERTIFICATE_FINGERPRINTS = [
  'FA:C6:17:45:DC:09:03:78:6F:B9:ED:E6:2A:96:2B:39:9F:73:48:F0:BB:6F:89:9B:83:32:66:75:91:03:3B:9C',
  '14:6D:E9:83:C5:73:06:50:D8:EE:B9:95:2F:34:FC:64:16:A0:83:42:E6:1D:BE:A8:8A:04:96:B2:3F:CF:44:E5',
].join(',');

// The settings that need no container.
const FIXED_SETTINGS = {
  PORT: '3000',
  GOOGLE_APP_CLIENT_ID: 'snu-now-app.apps.googleusercontent.com',
  GOOGLE_ADMIN_CLIENT_ID: 'snu-now-admin.apps.googleusercontent.com',
  // signInAsAdministrator(app) signs in as this one.
  INITIAL_ADMINISTRATOR_EMAILS: 'admin@example.com',
  // Not a key: the tests never call Kakao.
  KAKAO_REST_API_KEY: 'test-kakao-rest-api-key',
  // Not a secret: sendAsWorker(app, …) sends it as the worker does.
  WORKER_TOKEN: 'test-worker-token-of-thirty-two-characters',
  PUBLIC_URL: 'https://snunow.example',
  ANDROID_CERTIFICATE_FINGERPRINTS,
  // Not a key, with OpenRouter's prefix: the tests give startApp a ScriptedModel (test/scripted-model.ts) for it.
  OPENROUTER_API_KEY: 'sk-or-test-openrouter-api-key',
  LLM_KEYS: '{}',
  MODEL_CACHE: 'breakpoints',
  // The defaults. A test of a limit starts an app with a smaller one.
  ASSISTANT_DAILY_MESSAGES: '50',
  ASSISTANT_MAX_STEPS: '8',
  ASSISTANT_TIMEOUT_MS: '30000',
  ASSISTANT_MAX_OUTPUT_TOKENS: '1000',
  TIMETABLE_READING_DAILY: '10',
  TIMETABLE_READING_TIMEOUT_MS: '30000',
  TIMETABLE_READING_MAX_OUTPUT_TOKENS: '16000',
  AUTOMATIC_PUBLICATION: 'on',
  AUTOMATIC_JUDGEMENT: 'off',
  SAME_EVENT_TITLE_RULE: 'off',
  SAME_EVENT_AI_CHOICE: 'off',
  EXTRA_SNU_COLLECTION: 'off',
  DAY_ONLY_PUBLICATION: 'off',
  JUDGEMENT_TIMEOUT_MS: '60000',
  JUDGEMENT_MAX_OUTPUT_TOKENS: '4000',
  LIBRARY_BOOKING_ENABLED: 'true',
  TUTORIAL_KWANJEONG_CHECK: 'false',
  // No timers: a test calls NotificationSender.sendDue() itself, and runs the topics step itself.
  NOTIFICATIONS_TICK_SECONDS: '0',
  TOPICS_TICK_SECONDS: '0',
  // No minute's check of party_closed: test/usage-party-closed.integration.test.ts runs it itself.
  PARTY_CLOSED_CHECK: 'off',
  TOPICS_RELIST: 'off',
  // No reading of dishes' kinds of food after a Collection, which would call the scripted model of another test.
  DISH_CUISINES: 'off',
  // Read by src/main.ts only: the tests start the application without its logger.
  LOG_FORMAT: 'text',
  // Off: POST /sentry/alerts answers 404. test/sentry-alerts.ts sets them, with placeholders, where a test needs them.
  SENTRY_WEBHOOK_SECRET: '',
  APP_CRASH_SLACK_WEBHOOK: '',
  // Off: no PostHog client is made. test/usage.ts sets a placeholder token, with a stand-in client, where a test needs it.
  POSTHOG_PROJECT_TOKEN: '',
} satisfies Partial<SettingValues>;

// Starts PostgreSQL and Redis once for every test file, brings the empty main database up to the current schema, loads
// the seed into it and keeps a copy as the template that a file with a database of its own clones (ownDatabase).
export default async function setup({ provide }: TestProject): Promise<() => Promise<void>> {
  const [postgres, redis] = await Promise.all([startPostgres(), startRedis()]);
  const accessTokenKeys = es256KeyPair();
  const settings: SettingValues = {
    ...FIXED_SETTINGS,
    DATABASE_URL: mainDatabaseUrl(postgres),
    ...redisSettings(redis),
    ACCESS_TOKEN_PRIVATE_KEY: accessTokenKeys.privateKey,
    ACCESS_TOKEN_PUBLIC_KEY: accessTokenKeys.publicKey,
  };
  migrate(settings.DATABASE_URL);
  await seed(settings.DATABASE_URL);
  await keepTemplate(settings.DATABASE_URL);
  provide('settings', settings);

  return async () => {
    await Promise.all([postgres.stop(), redis.stop()]);
  };
}
