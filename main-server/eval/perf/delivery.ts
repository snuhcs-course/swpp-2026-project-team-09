/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// The location delivery test (README.md in this folder):
//
//   node eval/perf/delivery.ts --base https://… --socket https://… --users users.json --pairs 1 --every 2 --count 210
//
// perf-1 and perf-2, perf-3 and perf-4, … are Friends at 'exact' (`accounts.ts create`). In each pair the second
// connects to the socket server as the app does, and the first uploads a position every `--every` seconds with
// POST /positions, `--count` times. A sample is the time from just before the upload is sent to the moment the
// second's socket receives that position's `position` event, matched by the sender and measuredAt. Both clients run
// in this one process on one machine, so the clock is the same at both ends. An upload whose event has not arrived
// LOST_AFTER_MS after it was sent is counted as lost, and as over the threshold.

import { readFile, writeFile } from 'node:fs/promises';
import { setTimeout as sleep } from 'node:timers/promises';
import { parseArgs } from 'node:util';
import { z } from 'zod';
import { io, type Socket } from 'socket.io-client';

const LOST_AFTER_MS = 10_000;
const THRESHOLD_MS = 2_000;
const CAMPUS = { latitude: 37.4502, longitude: 126.9525 };

const usersFileSchema = z.object({ users: z.array(z.object({ key: z.string(), id: z.string(), token: z.string() })) });

type Account = z.infer<typeof usersFileSchema>['users'][number];

interface Pending {
  sentAt: number;
  received?: number;
  status?: number;
  answeredAt?: number;
}

const { values: flags } = parseArgs({
  options: {
    base: { type: 'string' },
    socket: { type: 'string' },
    users: { type: 'string' },
    pairs: { type: 'string', default: '1' },
    every: { type: 'string', default: '5' },
    count: { type: 'string', default: '210' },
    out: { type: 'string' },
  },
});
if (flags.base === undefined || flags.users === undefined) {
  throw new Error(
    'Usage: delivery.ts --base <url> [--socket <url>] --users <users.json> [--pairs n --every s --count n]',
  );
}
const base = flags.base;
const socketUrl = flags.socket ?? base;
const pairCount = Number(flags.pairs);
const everyMs = Number(flags.every) * 1000;
const count = Number(flags.count);
const { users } = usersFileSchema.parse(JSON.parse(await readFile(flags.users, 'utf8')));
const pairs = Array.from({ length: pairCount }, (_, index) => ({
  sender: users[index * 2],
  receiver: users[index * 2 + 1],
}));
if (pairs.some(({ sender, receiver }) => sender === undefined || receiver === undefined)) {
  throw new Error(`${pairCount} pairs need ${pairCount * 2} accounts; the file has ${users.length}`);
}

const pending = new Map<string, Pending>();
const sockets: Socket[] = [];

function connect(receiver: Account): Promise<Socket> {
  return new Promise((resolve, reject) => {
    const socket = io(socketUrl, { transports: ['websocket'], auth: { token: receiver.token }, reconnection: false });
    socket.on('position', (position: { userId: string; measuredAt: string }) => {
      const sample = pending.get(`${position.userId}|${position.measuredAt}`);
      if (sample !== undefined && sample.received === undefined) {
        sample.received = performance.now();
      }
    });
    socket.once('connect', () => {
      resolve(socket);
    });
    socket.once('connect_error', reject);
  });
}

async function upload(sender: Account, offset: number): Promise<void> {
  const measuredAt = new Date().toISOString();
  const sample: Pending = { sentAt: performance.now() };
  pending.set(`${sender.id}|${measuredAt}`, sample);
  try {
    const response = await fetch(new URL('/positions', base), {
      method: 'POST',
      headers: { Authorization: `Bearer ${sender.token}`, 'Content-Type': 'application/json' },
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

for (const { receiver } of pairs) {
  // oxlint-disable-next-line no-await-in-loop -- connected one by one, as phones would
  sockets.push(await connect(receiver));
}
const startedAt = new Date().toISOString();
// The senders start spread over one interval, as phones would not all upload in the same millisecond.
await Promise.all(
  pairs.map(async ({ sender }, index) => {
    await sleep((everyMs * index) / pairCount);
    for (let round = 0; round < count; round += 1) {
      const next = sleep(everyMs);
      void upload(sender, round % 20);
      // oxlint-disable-next-line no-await-in-loop -- one upload per interval, as the app sends them
      await next;
    }
  }),
);
await sleep(LOST_AFTER_MS);
for (const socket of sockets) {
  socket.disconnect();
}

const all = [...pending.values()];
const delivered = all
  .filter(({ received }) => received !== undefined)
  .map(({ sentAt, received }) => (received ?? 0) - sentAt);
const sorted = delivered.toSorted((a, b) => a - b);
const pick = (p: number): number =>
  sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)] ?? NaN;
const round = (value: number): number => Math.round(value * 10) / 10;
const uploadTimes = all
  .filter(({ answeredAt }) => answeredAt !== undefined)
  .map(({ sentAt, answeredAt }) => (answeredAt ?? 0) - sentAt)
  .toSorted((a, b) => a - b);
const result = {
  base,
  socket: socketUrl,
  pairs: pairCount,
  everySeconds: everyMs / 1000,
  startedAt,
  uploads: all.length,
  uploadErrors: all.filter(({ status }) => status === undefined || status === 0 || status >= 400).length,
  delivered: delivered.length,
  lost: all.length - delivered.length,
  p50: round(pick(50)),
  p95: round(pick(95)),
  max: round(sorted.at(-1) ?? NaN),
  withinThreshold: round((delivered.filter((ms) => ms <= THRESHOLD_MS).length / all.length) * 100),
  uploadP50: round(uploadTimes[Math.ceil(uploadTimes.length / 2) - 1] ?? NaN),
};
const text = `${JSON.stringify(result, null, 2)}\n`;
if (flags.out !== undefined) {
  await writeFile(flags.out, text);
}
process.stdout.write(text);
