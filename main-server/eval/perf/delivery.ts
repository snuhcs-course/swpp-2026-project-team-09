/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// The location delivery test (README.md in this folder):
//
//   node eval/perf/delivery.ts --base http://… --socket http://… --users users.json --pairs 1 --every 2 --count 210
//   node eval/perf/delivery.ts --base http://… --socket http://… --users users.json --fanout 50 --every 5 --count 40
//
// With --pairs n, perf-1 and perf-2, perf-3 and perf-4, … are Friends at 'exact' (`accounts.ts create`): in each of
// the first n pairs the second connects to the socket server as the app does, and the first uploads a position every
// `--every` seconds with POST /positions, `--count` times. With --fanout k, perf-1 is Friends with everyone else
// (`accounts.ts create <n> star`): perf-2 … perf-(k+1) connect, and perf-1 uploads.
//
// A sample is one position reaching one Friend: the time from just before the upload is sent to the moment that
// Friend's socket receives the position's `position` event, matched by the sender and measuredAt. All clients run in
// this one process on one machine, so the clock is the same at both ends. A position that has not reached a Friend
// LOST_AFTER_MS after it was sent counts as lost, and as over the threshold. The connect time is from opening a
// socket to its `connect`, the access token checked.

import { readFile, writeFile } from 'node:fs/promises';
import { setTimeout as sleep } from 'node:timers/promises';
import { parseArgs } from 'node:util';
import { io, type Socket } from 'socket.io-client';
import { z } from 'zod';

const LOST_AFTER_MS = 10_000;
const THRESHOLD_MS = 2_000;
const CAMPUS = { latitude: 37.4502, longitude: 126.9525 };

const usersFileSchema = z.object({ users: z.array(z.object({ key: z.string(), id: z.string(), token: z.string() })) });

type Account = z.infer<typeof usersFileSchema>['users'][number];

interface Upload {
  sentAt: number;
  // The Friends it should reach, and when each socket received it.
  receivers: number;
  received: number[];
  status?: number;
  answeredAt?: number;
}

interface Route {
  sender: Account;
  receivers: Account[];
}

const { values: flags } = parseArgs({
  options: {
    base: { type: 'string' },
    socket: { type: 'string' },
    users: { type: 'string' },
    pairs: { type: 'string' },
    fanout: { type: 'string' },
    every: { type: 'string', default: '5' },
    count: { type: 'string', default: '210' },
    out: { type: 'string' },
  },
});
if (flags.base === undefined || flags.users === undefined) {
  throw new Error(
    'Usage: delivery.ts --base <url> [--socket <url>] --users <users.json> (--pairs n | --fanout k) [--every s --count n]',
  );
}
const base = flags.base;
const socketUrl = flags.socket ?? base;
const everyMs = Number(flags.every) * 1000;
const count = Number(flags.count);
const { users } = usersFileSchema.parse(JSON.parse(await readFile(flags.users, 'utf8')));

function routesOf(): Route[] {
  if (flags.fanout !== undefined) {
    const [sender, ...rest] = users;
    const receivers = rest.slice(0, Number(flags.fanout));
    if (sender === undefined || receivers.length < Number(flags.fanout)) {
      throw new Error(`A fan-out to ${flags.fanout} needs ${Number(flags.fanout) + 1} accounts`);
    }
    return [{ sender, receivers }];
  }
  const pairCount = Number(flags.pairs ?? '1');
  return Array.from({ length: pairCount }, (_, index) => {
    const sender = users[index * 2];
    const receiver = users[index * 2 + 1];
    if (sender === undefined || receiver === undefined) {
      throw new Error(`${pairCount} pairs need ${pairCount * 2} accounts; the file has ${users.length}`);
    }
    return { sender, receivers: [receiver] };
  });
}

const routes = routesOf();
const uploads = new Map<string, Upload>();
const sockets: Socket[] = [];
const connectTimes: number[] = [];

function connect(receiver: Account): Promise<Socket> {
  const opened = performance.now();
  return new Promise((resolve, reject) => {
    const socket = io(socketUrl, { transports: ['websocket'], auth: { token: receiver.token }, reconnection: false });
    socket.on('position', (position: { userId: string; measuredAt: string }) => {
      uploads.get(`${position.userId}|${position.measuredAt}`)?.received.push(performance.now());
    });
    socket.once('connect', () => {
      connectTimes.push(performance.now() - opened);
      resolve(socket);
    });
    socket.once('connect_error', reject);
  });
}

async function upload(route: Route, offset: number): Promise<void> {
  const measuredAt = new Date().toISOString();
  const sample: Upload = { sentAt: performance.now(), receivers: route.receivers.length, received: [] };
  uploads.set(`${route.sender.id}|${measuredAt}`, sample);
  try {
    const response = await fetch(new URL('/positions', base), {
      method: 'POST',
      headers: { Authorization: `Bearer ${route.sender.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        latitude: CAMPUS.latitude + offset * 0.00001,
        longitude: CAMPUS.longitude,
        accuracy: 10,
        measuredAt,
      }),
      signal: AbortSignal.timeout(LOST_AFTER_MS),
    });
    sample.status = response.status;
    await response.text();
  } catch {
    sample.status = 0;
  }
  sample.answeredAt = performance.now();
}

for (const receiver of routes.flatMap(({ receivers }) => receivers)) {
  // oxlint-disable-next-line no-await-in-loop -- connected one by one, as phones would
  sockets.push(await connect(receiver));
}
const startedAt = new Date().toISOString();
// The senders start spread over one interval, as phones would not all upload in the same millisecond.
await Promise.all(
  routes.map(async (route, index) => {
    await sleep((everyMs * index) / routes.length);
    for (let round = 0; round < count; round += 1) {
      const next = sleep(everyMs);
      void upload(route, round % 20);
      // oxlint-disable-next-line no-await-in-loop -- one upload per interval, as the app sends them
      await next;
    }
  }),
);
await sleep(LOST_AFTER_MS);
for (const socket of sockets) {
  socket.disconnect();
}

const round = (value: number): number => Math.round(value * 10) / 10;
const pick = (sorted: number[], p: number): number =>
  round(sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)] ?? Number.NaN);

const all = [...uploads.values()];
const expected = all.reduce((sum, { receivers }) => sum + receivers, 0);
const delivered = all
  .flatMap(({ sentAt, received }) => received.map((at) => at - sentAt))
  .filter((ms) => ms <= LOST_AFTER_MS)
  .toSorted((a, b) => a - b);
const uploadTimes = all
  .filter(({ answeredAt }) => answeredAt !== undefined)
  .map(({ sentAt, answeredAt }) => (answeredAt ?? 0) - sentAt)
  .toSorted((a, b) => a - b);
const connects = connectTimes.toSorted((a, b) => a - b);
const result = {
  base,
  socket: socketUrl,
  mode: flags.fanout === undefined ? `${routes.length} pairs` : `1 sender to ${flags.fanout} Friends`,
  everySeconds: everyMs / 1000,
  startedAt,
  uploads: all.length,
  uploadErrors: all.filter(({ status }) => status === undefined || status === 0 || status >= 400).length,
  samples: expected,
  delivered: delivered.length,
  lost: expected - delivered.length,
  p50: pick(delivered, 50),
  p95: pick(delivered, 95),
  max: round(delivered.at(-1) ?? Number.NaN),
  withinThreshold: round((delivered.filter((ms) => ms <= THRESHOLD_MS).length / expected) * 100),
  upload: { p50: pick(uploadTimes, 50), p95: pick(uploadTimes, 95) },
  connect: {
    count: connects.length,
    p50: pick(connects, 50),
    p95: pick(connects, 95),
    max: round(connects.at(-1) ?? 0),
  },
};
const text = `${JSON.stringify(result, null, 2)}\n`;
if (flags.out !== undefined) {
  await writeFile(flags.out, text);
}
process.stdout.write(text);
