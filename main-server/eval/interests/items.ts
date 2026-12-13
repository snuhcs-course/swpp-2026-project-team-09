/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { labelledPlaces, savedPage, savedPosts } from '../collection/gold.ts';
import { readPost, workerParsers } from '../collection/read-post.ts';
import { type Cells, cellsOf } from './score.ts';
import { eventsSchema, FILES, goldSchema, partiesSchema, readInterestsFile } from './sets.ts';

// The items of a part as the run reads them, and the gold cells they are scored against.

export interface Item {
  id: string;
  text: string;
}

// A fixed shuffle of the items, so that today's topics in use grow as events and 파티 come in mixed.
export function shuffled<Value>(values: readonly Value[], seed: number): Value[] {
  let state = seed;
  const next = (): number => {
    state = Math.imul(state + 0x6d_2b_79_f5, 1);
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
  };
  const out = [...values];
  for (let index = out.length - 1; index > 0; index -= 1) {
    const other = Math.floor(next() * (index + 1));
    [out[index], out[other]] = [out[other], out[index]];
  }
  return out;
}

export type Part = 'development' | 'held-out';

export async function itemsOf(part: Part): Promise<{ events: Item[]; parties: Item[] }> {
  const parsers = await workerParsers();
  const places = labelledPlaces();
  const saved = savedPosts();
  const events = readInterestsFile(FILES.events, eventsSchema)
    .events.filter((event) => event.part === part)
    .map(({ id, post }) => {
      const record = saved.get(post);
      if (record === undefined) {
        throw new Error(`No saved post ${post}`);
      }
      const read = readPost(record, savedPage(post), parsers, places);
      // As the topics step reads a published event: its title and description.
      return { id, text: `${read.title}\n${read.description}` };
    });
  const parties = readInterestsFile(FILES.parties, partiesSchema)
    .parties.filter((party) => party.part === part)
    // As the topics step reads a recruiting Quest: its title and description.
    .map(({ id, title, description }) => ({ id, text: `${title}\n${description}` }));
  return { events, parties };
}

export function goldCells(interests: string[]): Cells {
  const items = [
    ...readInterestsFile(FILES.eventsGold, goldSchema).items,
    ...readInterestsFile(FILES.partiesGold, goldSchema).items,
  ];
  return cellsOf({ labeller: 'claude-agents', labelledOn: '2026-12-03', items }, interests);
}
