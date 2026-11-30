/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { NO_CONTEXT, type RequestContext } from '../src/assistant/dto/answer.dto.js';
import { type ClientCapability, type Presented, type ToolContext } from '../src/assistant/feature.js';
import { FoundIds } from '../src/assistant/found-ids.js';
import { type DayItem } from '../src/assistant/free-time/free-time.js';
import { freeTimeTools } from '../src/assistant/free-time/free-time-tools.js';
import { type FreeTimeServices } from '../src/assistant/free-time/free-time-services.js';

// "수업 사이에 갈 수 있는 파티 있어?" at 13:05, the morning Class with no Place, the 15:30 Class in 302동, the User at
// home: findFreeTimeEvents answered needs, and the model asked "지금 어디에 계신지 알려 주세요" with nothing to press
// (P05 ticket 110). It counts from where the meal does (`originOf`): the item before, the position on campus, else the
// next item's Place, and says which; it asks only when there is none, with 지도에서 고르기 under the question.

const DATE = '2026-11-30';
const at = (clock: string): Date => new Date(`${DATE}T${clock}:00+09:00`);
const item = (start: string, end: string, placeId: string | null): DayItem => ({
  id: `${start}-${end}`,
  name: 'Class',
  start: at(start),
  end: at(end),
  placeId,
  isClass: true,
});

function run(
  items: DayItem[],
  request: RequestContext = NO_CONTEXT,
  given: Record<string, string> = {},
): { answer: Promise<unknown>; context: ToolContext } {
  const presented: Presented = { mapButtons: [], cards: [], proposal: null, answer: null, lookup: null, refusal: null };
  const context: ToolContext = {
    userId: 'me',
    now: at('13:05'),
    context: request,
    capabilities: new Set<ClientCapability>(['answer', 'answers', 'pick']),
    found: new FoundIds(),
    shown: null,
    presented,
    judged: new Map(),
    restaurants: new Map(),
  };
  const services = {
    days: { itemsOn: (): Promise<DayItem[]> => Promise.resolve(items) },
    recruiting: { enterable: none },
    globalEvents: { searchPublished: none },
    places: {
      at: (): object => ({ place: { id: 'HERE', name: '중앙도서관' } }),
      byId: (id: string): object => ({ id, name: id === 'P302' ? '302동' : '중앙도서관' }),
      placeIdOf: (): null => null,
    },
    travel: { travel: (): object => ({ seconds: 300, mode: 'walk' }), walkingSeconds: (): number => 300 },
  };
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- stand-ins with the calls the tool makes
  const tool = freeTimeTools(services as unknown as FreeTimeServices, true).findFreeTimeEvents;
  return { answer: tool.run({ date: DATE, from: 'now', to: '15:30', ...given }, context), context };
}

const none = (): Promise<never[]> => Promise.resolve([]);

const day = (): DayItem[] => [item('09:30', '10:45', null), item('15:30', '16:45', 'P302')];

describe('findFreeTimeEvents with no Place for the item before the gap', () => {
  it('counts from the next item’s Place, and says so, instead of asking', async () => {
    const { answer } = run(day());

    expect(await answer).toMatchObject({ result: 'found', countedFrom: { place: '302동', from: 'next' } });
  });

  it('counts from the position on campus when the app sent one', async () => {
    const { answer } = run(day(), { ...NO_CONTEXT, location: { latitude: 37.46, longitude: 126.95 } });

    expect(await answer).toMatchObject({ result: 'found', countedFrom: { place: '중앙도서관', from: 'location' } });
  });

  it('asks only when there is none, with 지도에서 고르기 under the question', async () => {
    const { answer, context } = run([item('09:30', '10:45', null), item('15:30', '16:45', null)]);

    expect(await answer).toMatchObject({ result: 'needs', needs: { side: 'before' } });
    expect(context.presented.offers).toEqual([expect.objectContaining({ kind: 'pick-place' })]);
  });
});

// PR 893's review.
describe('The picker and the Place it gives', () => {
  it('is never under the question about the side after, which asks for a time', async () => {
    const { answer, context } = run([item('09:30', '10:45', 'P302'), item('15:30', '16:45', null)]);

    expect(await answer).toMatchObject({ result: 'needs', needs: { side: 'after' } });
    expect(context.presented.offers).toBeUndefined();
  });

  it('takes the Place tapped on the map as where the User leaves from', async () => {
    const tapped = {
      ...NO_CONTEXT,
      tapped: { kind: 'place' as const, placeId: '00000000-0000-4000-8000-000000000001' },
    };
    const { answer } = run([item('09:30', '10:45', null), item('15:30', '16:45', 'P302')], tapped, {
      departurePlace: '00000000-0000-4000-8000-000000000001',
    });

    expect(await answer).toMatchObject({ result: 'found' });
  });
});
