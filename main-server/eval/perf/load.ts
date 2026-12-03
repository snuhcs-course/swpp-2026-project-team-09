/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// The response-time load test (README.md in this folder):
//
//   node eval/perf/load.ts --base https://… --users users.json --vus 64 --ramp 60 --duration 300 --out result.json
//
// Each virtual user is one perf- User of `accounts.ts create`, signed in with its token, and goes round the loop of
// LOOP below for as long as the test runs, with a think time between steps as a person's taps have. The virtual users
// start one after another over the ramp; the test then runs for the duration and stops every user at its end. Every
// request is timed from just before it is sent to the end of its body. A status of 400 or above, or no answer within
// TIMEOUT_MS, is an error.

import { readFile, writeFile } from 'node:fs/promises';
import { setTimeout as sleep } from 'node:timers/promises';
import { parseArgs } from 'node:util';
import { z } from 'zod';

const TIMEOUT_MS = 10_000;
// Inside the Campus Boundary, near 301동, so that the upload is kept and goes to the Friend.
const CAMPUS = { latitude: 37.4502, longitude: 126.9525 };

const usersFileSchema = z.object({ users: z.array(z.object({ key: z.string(), id: z.string(), token: z.string() })) });

type Account = z.infer<typeof usersFileSchema>['users'][number];

interface Sample {
  route: string;
  ms: number;
  ok: boolean;
  status: number;
  at: number;
}

const { values: flags } = parseArgs({
  options: {
    base: { type: 'string' },
    users: { type: 'string' },
    vus: { type: 'string', default: '64' },
    ramp: { type: 'string', default: '60' },
    duration: { type: 'string', default: '300' },
    'think-min': { type: 'string', default: '2' },
    'think-max': { type: 'string', default: '5' },
    out: { type: 'string' },
  },
});
if (flags.base === undefined || flags.users === undefined) {
  throw new Error('Usage: load.ts --base <url> --users <users.json> [--vus n --ramp s --duration s --out file]');
}
const base = flags.base;
const vus = Number(flags.vus);
const rampMs = Number(flags.ramp) * 1000;
const durationMs = Number(flags.duration) * 1000;
const thinkMinMs = Number(flags['think-min']) * 1000;
const thinkMaxMs = Number(flags['think-max']) * 1000;
const { users } = usersFileSchema.parse(JSON.parse(await readFile(flags.users, 'utf8')));
if (users.length < vus) {
  throw new Error(`${vus} virtual users need ${vus} accounts; the file has ${users.length}`);
}

const samples: Sample[] = [];
const started = Date.now();
const endsAt = started + rampMs + durationMs;
let stopping = false;

async function call(account: Account, route: string, method: string, path: string, body?: object): Promise<unknown> {
  const sent = performance.now();
  let status = 0;
  let parsed: unknown = null;
  try {
    const response = await fetch(new URL(path, base), {
      method,
      headers: {
        Authorization: `Bearer ${account.token}`,
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    status = response.status;
    const text = await response.text();
    parsed =
      text.length > 0 && response.headers.get('content-type')?.includes('json') === true ? JSON.parse(text) : null;
  } catch {
    status = 0;
  }
  const ms = performance.now() - sent;
  // Only what the measured window holds: after the ramp, before the end.
  const at = Date.now();
  if (at >= started + rampMs && at <= endsAt) {
    samples.push({ route, ms, ok: status > 0 && status < 400, status, at });
  }
  return parsed;
}

const think = (): Promise<void> => sleep(thinkMinMs + Math.random() * (thinkMaxMs - thinkMinMs));
const running = (): boolean => !stopping && Date.now() < endsAt;

const eventsSchema = z.array(z.object({ id: z.string() }));

// One pass of the app as a person uses it, a step between two think times: the map opens with what it shows, the
// position goes up as the phone sends it, the timetable and the party list are looked at, and an event is starred and
// unstarred.
function stepsOf(account: Account): (() => Promise<unknown>)[] {
  let eventId: string | undefined;
  const favorite = (method: 'PUT' | 'DELETE') => async (): Promise<void> => {
    if (eventId !== undefined) {
      await call(account, `${method} /global-events/:id/favorite`, method, `/global-events/${eventId}/favorite`);
    }
  };
  return [
    async () => {
      const [, , events] = await Promise.all([
        call(account, 'GET /users/me', 'GET', '/users/me'),
        call(account, 'GET /places', 'GET', '/places'),
        call(account, 'GET /global-events', 'GET', '/global-events'),
        call(account, 'GET /positions', 'GET', '/positions'),
        call(account, 'GET /quests', 'GET', '/quests'),
        call(account, 'GET /friends', 'GET', '/friends'),
        call(account, 'GET /notifications', 'GET', '/notifications'),
      ]);
      eventId ??= eventsSchema.safeParse(events).data?.[0]?.id;
    },
    () =>
      call(account, 'POST /positions', 'POST', '/positions', {
        latitude: CAMPUS.latitude + (Math.random() - 0.5) * 0.001,
        longitude: CAMPUS.longitude + (Math.random() - 0.5) * 0.001,
        accuracy: 10,
        measuredAt: new Date().toISOString(),
      }),
    () => call(account, 'GET /timetable/classes', 'GET', '/timetable/classes'),
    () => call(account, 'GET /parties', 'GET', '/parties'),
    favorite('PUT'),
    favorite('DELETE'),
  ];
}

async function loop(account: Account): Promise<void> {
  const steps = stepsOf(account);
  for (let index = 0; running(); index = (index + 1) % steps.length) {
    // oxlint-disable-next-line no-await-in-loop -- one step after another, as a person goes
    await steps[index]?.();
    // oxlint-disable-next-line no-await-in-loop -- as above
    await think();
  }
}

const round = (value: number): number => Math.round(value * 10) / 10;

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return Number.NaN;
  const rank = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.min(sorted.length - 1, Math.max(0, rank))] ?? Number.NaN;
}

function summary(of: Sample[]): object {
  const sorted = of.map(({ ms }) => ms).toSorted((a, b) => a - b);
  const errors = of.filter(({ ok }) => !ok).length;
  return {
    count: of.length,
    errors,
    errorRate: of.length === 0 ? 0 : round((errors / of.length) * 100),
    p50: round(percentile(sorted, 50)),
    p95: round(percentile(sorted, 95)),
    p99: round(percentile(sorted, 99)),
    max: round(sorted.at(-1) ?? Number.NaN),
  };
}

// A line every 10 seconds, so that a rising error rate is seen while it runs and the run stopped with Ctrl-C.
const progress = setInterval(() => {
  const recent = samples.filter(({ at }) => at > Date.now() - 10_000);
  process.stderr.write(`${Math.round((Date.now() - started) / 1000)} s ${JSON.stringify(summary(recent))}\n`);
}, 10_000);
process.on('SIGINT', () => {
  stopping = true;
});

const runs = users.slice(0, vus).map(async (account, index) => {
  await sleep((rampMs * index) / vus);
  await loop(account);
});
await Promise.all(runs);
clearInterval(progress);

const routes = [...new Set(samples.map(({ route }) => route))].toSorted();
const result = {
  base,
  vus,
  rampSeconds: rampMs / 1000,
  durationSeconds: durationMs / 1000,
  thinkSeconds: [thinkMinMs / 1000, thinkMaxMs / 1000],
  startedAt: new Date(started).toISOString(),
  stoppedEarly: stopping,
  statuses: Object.fromEntries(
    [...new Set(samples.filter(({ ok }) => !ok).map(({ status }) => status))].map((status) => [
      status,
      samples.filter((sample) => sample.status === status).length,
    ]),
  ),
  requestsPerSecond: Math.round((samples.length / (durationMs / 1000)) * 10) / 10,
  overall: summary(samples),
  routes: Object.fromEntries(routes.map((route) => [route, summary(samples.filter((s) => s.route === route))])),
};
const text = `${JSON.stringify(result, null, 2)}\n`;
if (flags.out !== undefined) {
  await writeFile(flags.out, text);
}
process.stdout.write(text);
