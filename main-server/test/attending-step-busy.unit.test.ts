/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { busySteps } from '../src/assistant/events/event-times.js';
import { UserDayService } from '../src/assistant/free-time/user-day.service.js';
import { type SubQuestContent } from '../src/quests/dto/quest.dto.js';

// P05 ticket 103: the attending step of a Quest for a Global Event is busy for the event's times; an hour from a start
// with no end, never 30 minutes or the rest of the day; and not at all for a day with no time of day. A step of the
// User's own keeps its own times. The steps reach the day as `heldSubQuests` gives them, through `busySteps`.

const DATE = '2026-11-30';
const at = (clock: string): string => `${DATE}T${clock}:00+09:00`;

const step = (id: string, startsAt: string, endsAt: string | null, attending: boolean): SubQuestContent => ({
  id,
  questTitle: id,
  startsAt,
  endsAt,
  place: null,
  cancelled: false,
  attending,
});

async function busyOf(steps: SubQuestContent[]): Promise<Record<string, string>> {
  const service = new UserDayService(
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- a stand-in with the one call itemsOn makes
    { classesOf: () => Promise.resolve([]) } as never,
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- a stand-in with the one call itemsOn makes
    { heldSubQuests: () => Promise.resolve(busySteps(steps)) } as never,
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- a stand-in with the one call itemsOn makes
    { placeIdOf: () => null } as never,
  );
  const items = await service.itemsOn('me', DATE);
  return Object.fromEntries(items.map(({ id, start, end }) => [id, `${start.toISOString()}–${end.toISOString()}`]));
}

const span = (from: string, to: string): string =>
  `${new Date(at(from)).toISOString()}–${new Date(at(to)).toISOString()}`;

describe('The busy time of a step', () => {
  it('of an event with a start and no end is an hour from its start', async () => {
    expect(await busyOf([step('concert', at('19:00'), null, true)])).toEqual({ concert: span('19:00', '20:00') });
  });

  it('of an event on a day with no time of day is none', async () => {
    expect(await busyOf([step('fair', at('00:00'), null, true), step('expo', at('00:00'), at('23:59'), true)])).toEqual(
      {},
    );
  });

  it('of the User’s own, with its own times, is those times', async () => {
    expect(await busyOf([step('lunch', at('12:00'), at('13:00'), false)])).toEqual({ lunch: span('12:00', '13:00') });
  });
});
