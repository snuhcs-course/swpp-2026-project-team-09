/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// The load test's Users (README.md in this folder). It runs where the main server runs, with its DATABASE_URL and
// ACCESS_TOKEN_PRIVATE_KEY, and reads the built server's Prisma client, so that the key never leaves the server:
//
//   kubectl exec -i <main-server pod> -- node --input-type=module-typescript - create 192 < eval/perf/accounts.ts
//   kubectl exec -i <main-server pod> -- node --input-type=module-typescript - remove < eval/perf/accounts.ts
//
// `create <n>` makes n onboarded Users `perf-1` … `perf-n` with the Master Switch on, one open Session each, and makes
// perf-1 and perf-2, perf-3 and perf-4, … Friends at 'exact' both ways, or with `create <n> star` perf-1 and each of
// the others. It prints their ids and access tokens as JSON.
// `remove` deletes every row that points at a perf- User or at their Sessions, then the Users, and their positions in
// Redis, and prints the counts with the number of other Users before and after. `count` prints how many perf- and
// other Users there are.

/* oxlint-disable typescript/no-unsafe-type-assertion -- the built server's own modules, loaded by path from its folder */
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { PrismaClient as Client, Prisma } from '../../src/generated/prisma/client.ts';

const SUBJECT_PREFIX = 'perf-';
const EMAIL_DOMAIN = '@perf.invalid';
const TOKEN_LIFETIME = '3h';
const FRIEND_ID_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

interface Signer {
  signAsync(payload: object): Promise<string>;
}

function setting(name: string): string {
  const value = process.env[name];
  if (value === undefined) {
    throw new Error(`${name} is not set`);
  }
  return value;
}

// From the main server's own folder, as `node dist/main` would.
const fromServer = createRequire(join(process.cwd(), 'package.json'));

async function connect(): Promise<Client> {
  const { PrismaClient } = (await import(
    pathToFileURL(join(process.cwd(), 'dist/generated/prisma/client.js')).href
  )) as { PrismaClient: new (options: object) => Client };
  const { PrismaPg } = (await import(fromServer.resolve('@prisma/adapter-pg'))) as {
    PrismaPg: new (options: object) => object;
  };
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: setting('DATABASE_URL') }) });
}

async function deletePositions(userIds: string[]): Promise<number> {
  if (userIds.length === 0) {
    return 0;
  }
  const { Redis } = (await import(fromServer.resolve('ioredis'))) as {
    Redis: new (options: object) => { del(keys: string[]): Promise<number>; quit(): Promise<unknown> };
  };
  const redis = new Redis({ host: setting('REDIS_HOST'), port: Number(setting('REDIS_PORT')) });
  try {
    return await redis.del(userIds.map((id) => `position:${id}`));
  } finally {
    await redis.quit();
  }
}

async function signer(): Promise<Signer> {
  const { JwtService } = (await import(fromServer.resolve('@nestjs/jwt'))) as {
    JwtService: new (options: object) => Signer;
  };
  return new JwtService({
    privateKey: setting('ACCESS_TOKEN_PRIVATE_KEY'),
    signOptions: { algorithm: 'ES256', audience: 'snu-now-app', expiresIn: TOKEN_LIFETIME },
  });
}

// 'PF' and the index in the Friend ID alphabet: never one a real User was given unless by chance, and then refused.
function friendId(index: number): string {
  let rest = index;
  let digits = '';
  for (let place = 0; place < 6; place += 1) {
    digits = FRIEND_ID_ALPHABET.charAt(rest % FRIEND_ID_ALPHABET.length) + digits;
    rest = Math.floor(rest / FRIEND_ID_ALPHABET.length);
  }
  return `PF${digits}`;
}

// perf-1 and perf-2, perf-3 and perf-4, …, or with `star` perf-1 and each of the others: Friends at 'exact' both ways.
function friendPairs(users: { id: string }[], now: Date, star: boolean): Prisma.FriendshipCreateManyInput[] {
  const pairs: Prisma.FriendshipCreateManyInput[] = [];
  const step = star ? 1 : 2;
  for (let index = star ? 1 : 0; index < users.length; index += step) {
    const one = star ? users[0] : users[index];
    const other = star ? users[index] : users[index + 1];
    if (one !== undefined && other !== undefined) {
      const [userAId, userBId] = one.id < other.id ? [one.id, other.id] : [other.id, one.id];
      pairs.push({
        userAId,
        userBId,
        senderId: one.id,
        acceptedAt: now,
        userALevel: 'exact',
        userBLevel: 'exact',
      });
    }
  }
  return pairs;
}

async function create(prisma: Client, count: number, star: boolean): Promise<void> {
  const existing = await prisma.user.count({ where: { googleSubject: { startsWith: SUBJECT_PREFIX } } });
  if (existing > 0) {
    throw new Error(`${existing} perf- Users exist already: run remove first`);
  }
  const jwt = await signer();
  const now = new Date();
  const users = [];
  for (let index = 1; index <= count; index += 1) {
    const key = `${SUBJECT_PREFIX}${index}`;
    // oxlint-disable-next-line no-await-in-loop -- a User before their Session, one at a time
    const user = await prisma.user.create({
      data: {
        googleSubject: key,
        email: `${key}${EMAIL_DOMAIN}`,
        name: key,
        department: '성능 측정',
        admissionYear: 2026,
        googleName: key,
        friendId: friendId(index),
        onboardedAt: now,
        masterSwitchOn: true,
        usageConsent: false,
        sessions: { create: {} },
      },
      select: { id: true, sessions: { select: { id: true } } },
    });
    const [session] = user.sessions;
    if (session === undefined) {
      throw new Error(`No Session for ${key}`);
    }
    // oxlint-disable-next-line no-await-in-loop -- signed in order
    users.push({ key, id: user.id, token: await jwt.signAsync({ sub: user.id, sid: session.id }) });
  }
  const pairs = friendPairs(users, now, star);
  await prisma.friendship.createMany({ data: pairs });
  process.stdout.write(`${JSON.stringify({ createdAt: now.toISOString(), users })}\n`);
}

interface Reference {
  table: string;
  column: string;
}

// The foreign keys that point at the given table's id, from the catalog, so that a table added later is covered too.
function referencesTo(prisma: Client, table: string): Promise<Reference[]> {
  return prisma.$queryRawUnsafe<Reference[]>(
    `SELECT rel.relname AS "table", att.attname AS "column"
       FROM pg_constraint con
       JOIN pg_class rel ON rel.oid = con.conrelid
       JOIN pg_class ref ON ref.oid = con.confrelid
       JOIN pg_namespace ns ON ns.oid = rel.relnamespace
       JOIN pg_attribute att ON att.attrelid = con.conrelid AND att.attnum = con.conkey[1]
      WHERE con.contype = 'f' AND ref.relname = $1 AND ns.nspname = current_schema()`,
    table,
  );
}

async function deleteReferencing(prisma: Client, references: Reference[], ids: string[]): Promise<Map<string, number>> {
  const deleted = new Map<string, number>();
  // A row may itself be pointed at by another (a Party by its members), so the tables go round until nothing is left.
  for (let pass = 0; pass < 6; pass += 1) {
    let left = 0;
    for (const { table, column } of references) {
      try {
        // oxlint-disable-next-line no-await-in-loop -- in order, since one table's rows may block another's
        const count = await prisma.$executeRawUnsafe(`DELETE FROM "${table}" WHERE "${column}" = ANY($1::uuid[])`, ids);
        deleted.set(`${table}.${column}`, (deleted.get(`${table}.${column}`) ?? 0) + count);
      } catch {
        left += 1;
      }
    }
    if (left === 0) {
      return deleted;
    }
  }
  throw new Error('Some rows that point at the perf- Users could not be deleted');
}

const notPerf = { NOT: { googleSubject: { startsWith: SUBJECT_PREFIX } } };

async function countUsers(prisma: Client): Promise<void> {
  const perfUsers = await prisma.user.count({ where: { googleSubject: { startsWith: SUBJECT_PREFIX } } });
  const otherUsers = await prisma.user.count({ where: notPerf });
  process.stdout.write(`${JSON.stringify({ perfUsers, otherUsers })}\n`);
}

async function remove(prisma: Client): Promise<void> {
  const otherBefore = await prisma.user.count({ where: notPerf });
  const users = await prisma.user.findMany({
    where: { googleSubject: { startsWith: SUBJECT_PREFIX }, email: { endsWith: EMAIL_DOMAIN } },
    select: { id: true },
  });
  const userIds = users.map(({ id }) => id);
  const sessionIds = (await prisma.session.findMany({ where: { userId: { in: userIds } }, select: { id: true } })).map(
    ({ id }) => id,
  );
  const bySession = await deleteReferencing(prisma, await referencesTo(prisma, 'sessions'), sessionIds);
  const byUser = await deleteReferencing(prisma, await referencesTo(prisma, 'users'), userIds);
  const removedUsers = await prisma.user.deleteMany({ where: { id: { in: userIds } } });
  const positions = await deletePositions(userIds);
  const left = await prisma.user.count({ where: { googleSubject: { startsWith: SUBJECT_PREFIX } } });
  const otherAfter = await prisma.user.count({ where: notPerf });
  const rows = Object.fromEntries([...bySession, ...byUser].filter(([, deleted]) => deleted > 0));
  process.stdout.write(
    `${JSON.stringify({ users: removedUsers.count, rows, positions, perfUsersLeft: left, otherBefore, otherAfter })}\n`,
  );
}

const [command, argument, shape] = process.argv.slice(2);
const prisma = await connect();
try {
  if (command === 'create') {
    await create(prisma, Number(argument), shape === 'star');
  } else if (command === 'count') {
    await countUsers(prisma);
  } else if (command === 'remove') {
    await remove(prisma);
  } else {
    throw new Error('Usage: accounts.ts create <count> [star] | count | remove');
  }
} finally {
  await prisma.$disconnect();
}
