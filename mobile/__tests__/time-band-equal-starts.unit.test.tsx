/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen } from '@testing-library/react-native';

import { MEAL_PLAN_3 } from '@/api/mock/data/meal-answer-plan-3';
import { TimeBand } from '@/screens/main/answer/time-band';

// Two busy stretches of one lane that start together (the user's phone, 2026-11-30: "two children with the same key,
// busy-2026-11-30T16:30:00+09:00") are both drawn, and React warns of no key: the key carries the stretch's place.
const { band } = MEAL_PLAN_3;
const at = (clock: string): string => `2026-11-17T${clock}:00+09:00`;
const noop = (): void => undefined;

describe('A lane with two busy stretches of one start', () => {
  it('draws both, with no key warning', async () => {
    const error = jest.spyOn(console, 'error').mockImplementation(noop);
    const [me, ...rest] = band.lanes;
    const twice = [
      { startAt: at('12:00'), endAt: at('12:20') },
      { startAt: at('12:00'), endAt: at('12:40') },
    ];
    const lanes = me === undefined ? rest : [{ ...me, busy: twice }, ...rest];

    await render(
      <TimeBand
        band={{ ...band, lanes }}
        disabled={false}
        focus={null}
        onDrop={noop}
        fixed={{ from: null, until: null }}
      />,
    );

    expect(screen.getAllByTestId(`time-band-busy-${me?.userId ?? ''}`)).toHaveLength(2);
    expect(error.mock.calls.flat().join(' ')).not.toContain('same key');
    error.mockRestore();
  });
});
