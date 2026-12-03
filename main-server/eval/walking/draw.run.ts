/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { readCampusBoundary } from '../../src/common/campus-boundary.js';
import { METRES_PER_DEGREE, metresPerDegreeEast } from '../../src/common/geometry.js';
import { SEED_DIRECTORY } from '../../src/common/seed-directory.js';
import { readSeedPlaces } from '../../src/places/places.seed.js';
import { walkingTableSchema } from '../../src/travel/walking-table.js';
import { z } from 'zod';

// `pnpm walking:draw`: the pairs of the second walking set (eval/walking/README.md), drawn from the Places by a seeded
// random draw, so that anyone gets the same pairs from the same seed and seed files. It reads no walked time and no
// table time: a pair is chosen by its two Places alone, by straight line and the rise between their heights.
// WALKING_DRAW_SEED sets the seed (2026-12-03).

const SEED = process.env.WALKING_DRAW_SEED ?? '2026-12-03';
const WALKERS = ['W1', 'W2', 'W3'] as const;
const OUT = new URL('second-set.json', import.meta.url);
const FIRST_SET = new URL('pairs.json', import.meta.url);
const TABLE = new URL('../../seed/walking-table.json', import.meta.url);
// The flat speed of the table, only to tell how far the mapped path goes round compared with the straight line.
const FLAT_METRES_PER_SECOND = 1.3967;

// Kinds of pairs, each with how many to draw. A pair falls in the first kind it fits.
const KINDS = [
  { kind: 'uphill', count: 9, fits: (p: Candidate): boolean => p.rise >= 25 && p.metres >= 150 && p.metres <= 900 },
  { kind: 'downhill', count: 9, fits: (p: Candidate): boolean => p.rise <= -25 && p.metres >= 150 && p.metres <= 900 },
  {
    kind: 'around',
    count: 9,
    fits: (p: Candidate): boolean => Math.abs(p.rise) < 15 && p.metres >= 80 && p.metres <= 400 && p.detour >= 1.8,
  },
  {
    kind: 'long',
    count: 9,
    fits: (p: Candidate): boolean => p.metres > 700 && p.metres <= 1500 && Math.abs(p.rise) < 25,
  },
  {
    kind: 'short',
    count: 12,
    fits: (p: Candidate): boolean => p.metres >= 80 && p.metres < 300 && Math.abs(p.rise) < 10,
  },
  {
    kind: 'medium',
    count: 12,
    fits: (p: Candidate): boolean => p.metres >= 300 && p.metres <= 700 && Math.abs(p.rise) < 25,
  },
] as const;

const endsSchema = z.object({ fromPlaceId: z.string(), toPlaceId: z.string() });
const firstSetSchema = z.object({ test: z.array(endsSchema), calibration: z.array(endsSchema) });

interface Place {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  elevation: number;
}

interface Candidate {
  from: Place;
  to: Place;
  metres: number;
  rise: number;
  detour: number;
}

// mulberry32 over a 32-bit hash of the seed text.
function random(seed: string): () => number {
  let state = 2_166_136_261;
  for (let index = 0; index < seed.length; index += 1) {
    state = Math.imul(state ^ (seed.codePointAt(index) ?? 0), 16_777_619) >>> 0;
  }
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
  };
}

function shuffled<T>(items: readonly T[], next: () => number): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(next() * (index + 1));
    const one = copy[index];
    const another = copy[other];
    if (one !== undefined && another !== undefined) {
      copy[index] = another;
      copy[other] = one;
    }
  }
  return copy;
}

function metresBetween(one: Place, other: Place): number {
  const north = (other.latitude - one.latitude) * METRES_PER_DEGREE;
  const east = (other.longitude - one.longitude) * metresPerDegreeEast(one.latitude);
  return Math.hypot(north, east);
}

function git(...args: string[]): string {
  return execFileSync('git', args, { encoding: 'utf8' }).trim();
}

type Drawn = Candidate & { kind: string };

// Places a person can walk to the door of: not a store room, and none of the first set's, so that the set is new.
async function candidatePairs(): Promise<Candidate[]> {
  const table = walkingTableSchema.parse(JSON.parse(readFileSync(TABLE, 'utf8')));
  const first = firstSetSchema.parse(JSON.parse(readFileSync(FIRST_SET, 'utf8')));
  const used = new Set(
    [...first.test, ...first.calibration].flatMap(({ fromPlaceId, toPlaceId }) => [fromPlaceId, toPlaceId]),
  );
  const seeded = await readSeedPlaces(SEED_DIRECTORY, await readCampusBoundary(SEED_DIRECTORY));
  const rowOf = new Map(table.places.map(({ id }, row) => [id, row]));
  const places: Place[] = seeded.flatMap(({ id, number, name, latitude, longitude }) => {
    const row = table.places[rowOf.get(id) ?? -1];
    const label = number === null ? name : `${number}동 ${name}`;
    return row === undefined || used.has(id) || /창고|수조|저장/u.test(name)
      ? []
      : [{ id, name: label, latitude, longitude, elevation: row.elevation }];
  });
  return places.flatMap((from) =>
    places.flatMap((to) => {
      if (from.id === to.id) {
        return [];
      }
      const metres = metresBetween(from, to);
      const seconds = table.placeToPlace[rowOf.get(from.id) ?? -1]?.[rowOf.get(to.id) ?? -1] ?? Number.NaN;
      return [
        { from, to, metres, rise: to.elevation - from.elevation, detour: (seconds * FLAT_METRES_PER_SECOND) / metres },
      ];
    }),
  );
}

function draw(candidates: readonly Candidate[]): Drawn[] {
  const next = random(SEED);
  const taken = new Set<string>();
  const drawn: Drawn[] = [];
  for (const { kind, count } of KINDS) {
    const pool = shuffled(
      candidates.filter((candidate) => KINDS.find((one) => one.fits(candidate))?.kind === kind),
      next,
    );
    let added = 0;
    for (const candidate of pool) {
      // Each Place in at most one pair, so that no corner of the campus weighs twice.
      if (added === count || taken.has(candidate.from.id) || taken.has(candidate.to.id)) {
        continue;
      }
      taken.add(candidate.from.id);
      taken.add(candidate.to.id);
      drawn.push({ ...candidate, kind });
      added += 1;
    }
    if (added < count) {
      throw new Error(`Only ${added} ${kind} pairs for ${count}`);
    }
  }
  return drawn;
}

// From a first pair, the nearest next start each time.
function shortestOrder(pairs: readonly Drawn[]): Drawn[] {
  const left = [...pairs];
  const route = [left.shift()].filter((pair) => pair !== undefined);
  while (left.length > 0) {
    const end = route.at(-1)?.to;
    left.sort((a, b) => (end === undefined ? 0 : metresBetween(end, a.from) - metresBetween(end, b.from)));
    const nearest = left.shift();
    if (nearest !== undefined) {
      route.push(nearest);
    }
  }
  return route;
}

// Each kind dealt round the walkers in turn, so that every walker has every kind.
function dealt(drawn: readonly Drawn[]): (Drawn & { walker: string; order: number })[] {
  const byWalker = new Map<string, Drawn[]>(WALKERS.map((walker) => [walker, []]));
  for (const [index, pair] of drawn.entries()) {
    byWalker.get(WALKERS[index % WALKERS.length] ?? 'W1')?.push(pair);
  }
  return [...byWalker].flatMap(([walker, pairs]) =>
    shortestOrder(pairs).map(({ kind, from, to, metres, rise, detour }, index) => ({
      walker,
      order: index + 1,
      kind,
      from,
      to,
      metres,
      rise,
      detour,
    })),
  );
}

test('the second walking set is drawn', async () => {
  const pairs = dealt(draw(await candidatePairs()));
  const file = {
    source:
      `Drawn by pnpm walking:draw with seed "${SEED}" at commit ${git('rev-parse', '--short', 'HEAD')}, from the seed's ` +
      'Places less those of pairs.json and store rooms. Chosen by straight line and rise, and for the "around" kind by ' +
      "how far the table's path goes round; no walked time was read. A pair's time is read only when the set is scored.",
    seed: SEED,
    pairs: pairs.map(({ walker, order, kind, from, to, metres, rise }, index) => ({
      pair: `N${index + 1}`,
      walker,
      order,
      kind,
      from: from.name,
      to: to.name,
      straightLineMetres: Math.round(metres),
      riseMetres: Math.round(rise * 10) / 10,
      fromPlaceId: from.id,
      toPlaceId: to.id,
    })),
  };
  writeFileSync(OUT, `${JSON.stringify(file, null, 2)}\n`);
  expect(file.pairs).toHaveLength(KINDS.reduce((sum, { count }) => sum + count, 0));
});
