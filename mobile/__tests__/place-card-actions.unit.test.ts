/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { LookupAction } from '@/api/lookup-types';
import { placeActions } from '@/screens/main/place-card';

// The card button rules of 2026-12-01 on a pressed building's card: the first plan is the main one, the second the
// outlined one, and each after them a row of the card; 길찾기 takes the first place left. Partitions: no plan, one plan,
// two plans, three plans; with and without the way there.

const GUIDE: LookupAction = {
  kind: 'guide',
  to: { placeId: 'p302', label: '302동', latitude: 37.448, longitude: 126.952 },
};

function planOf(label: string): LookupAction {
  return { kind: 'plan', label, input: { kind: 'events', date: '2026-12-01', eventIds: [] } };
}

function nothing(): void {
  // A stub's press does nothing.
}

const PLAN = { asked: null, asking: false, ask: nothing };

function words(actions: readonly LookupAction[]): { main?: string; other?: string; rows: string[] } {
  const { main, other, rows } = placeActions(actions, { plan: PLAN, onGuide: nothing });
  return {
    ...(main === null ? {} : { main: main.label }),
    ...(other === null ? {} : { other: other.label }),
    rows: rows.map(({ label }) => label),
  };
}

describe("a pressed building's card's actions", () => {
  it('make 길찾기 the main one where there is no plan', () => {
    expect(words([GUIDE])).toEqual({ main: '길찾기', rows: [] });
  });

  it('stand 길찾기 on the left beside a single plan, the main one', () => {
    expect(words([planOf('여기서 먹기'), GUIDE])).toEqual({ main: '여기서 먹기', other: '길찾기', rows: [] });
  });

  it('keep two cells for three plans and the way there, the rest rows of the card', () => {
    const actions = [planOf('여기서 먹기'), planOf('행사 보기'), planOf('같이 갈 파티'), GUIDE];

    expect(words(actions)).toEqual({ main: '여기서 먹기', other: '행사 보기', rows: ['같이 갈 파티', '길찾기'] });
  });

  it('show the asked plan busy and the others disabled while it is asked', () => {
    const asking = { asked: '행사 보기', asking: true, ask: nothing };
    const { main, other } = placeActions([planOf('행사 보기'), planOf('같이 갈 파티')], {
      plan: asking,
      onGuide: nothing,
    });

    expect(main).toMatchObject({ busy: true, disabled: false });
    expect(other).toMatchObject({ busy: false, disabled: true });
  });
});
