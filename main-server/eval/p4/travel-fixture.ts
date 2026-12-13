/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-31  Opus 5.5   prompted by TaeHyun79
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { readFileSync } from 'node:fs';
import { z } from 'zod';
import { type Travel, type TravelProvider } from '../../src/travel/travel.js';
import { WALKING_TABLE_FILE, type WalkingTable, walkingTableSchema } from '../../src/travel/walking-table.js';
import { type Seeded, seedOf } from '../world.ts';

// The frozen travel fixture (spec P04, "Evaluation plan" 1): for every ordered pair of the P4 world's Places by seed
// name, the seconds and the mode, whatever the time of day. Bound in the place of the real Travel Times, so that the
// labels do not change when the walking table or the shuttle file does.

const fixtureSchema = z.strictObject({
  note: z.string(),
  rows: z.array(
    z.strictObject({
      from: z.string(),
      to: z.string(),
      seconds: z.int().min(0),
      mode: z.enum(['walk', 'shuttle']),
    }),
  ),
});

export type TravelRow = z.infer<typeof fixtureSchema>['rows'][number];

export function travelFixture(): TravelRow[] {
  const file = new URL('travel-fixture.json', import.meta.url);
  return fixtureSchema.parse(JSON.parse(readFileSync(file, 'utf8'))).rows;
}

// The product's walking table (seed/walking-table.json), which `pnpm walking:build` writes from the seed files.
export function seedWalkingTable(): WalkingTable {
  const file = new URL(`../../seed/${WALKING_TABLE_FILE}`, import.meta.url);
  return walkingTableSchema.parse(JSON.parse(readFileSync(file, 'utf8')));
}

// The fixture as the provider of `travel`, once it knows the world's Places by id.
export class FixtureTravel implements TravelProvider {
  private ways = new Map<string, Travel>();
  // The walking seconds of a pair the fixture does not hold, from the product's walking table, by Place id; none for
  // the frozen P4 suite, whose labels the fixture alone decides.
  private table: { rowOf: Map<string, number>; seconds: readonly (readonly number[])[] } | null = null;

  // Puts the fixture's Places, which it names by seed, under the ids of the world seeded.
  bind(seeds: Readonly<Record<string, Seeded>>): void {
    const idOf = (name: string): string => seedOf(seeds, 'place', name).id;
    this.ways = new Map(
      travelFixture().map(({ from, to, seconds, mode }) => [`${idOf(from)} ${idOf(to)}`, { seconds, mode }]),
    );
  }

  // Answers a pair the fixture does not hold on foot, as the walking table gives it (the Iteration 5 suite's worlds).
  walkWhereMissing(table: WalkingTable): void {
    this.table = {
      rowOf: new Map(table.places.map(({ id }, row) => [id, row])),
      seconds: table.placeToPlace,
    };
  }

  travel(fromPlaceId: string, toPlaceId: string): Travel {
    const way = this.ways.get(`${fromPlaceId} ${toPlaceId}`) ?? this.walked(fromPlaceId, toPlaceId);
    if (way === undefined) {
      throw new Error(`The travel fixture has no way from ${fromPlaceId} to ${toPlaceId}`);
    }
    return way;
  }

  private walked(fromPlaceId: string, toPlaceId: string): Travel | undefined {
    const from = this.table?.rowOf.get(fromPlaceId);
    const to = this.table?.rowOf.get(toPlaceId);
    const seconds = from === undefined || to === undefined ? undefined : this.table?.seconds[from]?.[to];
    return seconds === undefined ? undefined : { seconds, mode: 'walk' };
  }

  // The labels take one way for each pair, and leave-by times are worked from it.
  walkingSeconds(fromPlaceId: string, toPlaceId: string): number {
    return this.travel(fromPlaceId, toPlaceId).seconds;
  }
}
