/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// A time set by hand that runs into the User's own item reads from the bar alone, with no words (P01 ticket 50; the
// user, 2026-11-30: "텍스트 자체가 필요없고, 그냥 겹친다는 UI를 잘 보이게만"). Partitions: a span over the User's own
// Class after let-go, a short one, one clear of his items, one over a Friend's stretch alone. Expected values: the
// stored band of "배고파, 민수랑 같이" (range 11:30–13:30, 나's Class from 13:00), its span moved by hand.

import { render, screen } from '@testing-library/react-native';
import { MEAL_PLAN_3 } from '@/api/mock/data/meal-answer-plan-3';
import { color } from '@/design-system';
import { TimeBand } from '@/screens/main/answer/time-band';

const at = (clock: string): string => `2026-11-17T${clock}:00+09:00`;
const noop = (): void => undefined;

async function show(startAt: string, endAt: string): Promise<void> {
  const band = { ...MEAL_PLAN_3.band, startAt, endAt, overlap: undefined };
  await render(
    <TimeBand band={band} disabled={false} fixed={{ from: null, until: null }} focus={null} onDrop={noop} />,
  );
}

describe('The span over the User’s own Class, after let-go', () => {
  it('draws the part over it in the warning colour over the band, with a white edge, and no words', async () => {
    await show(at('12:40'), at('13:10'));

    const over = screen.getByTestId(`time-band-red-${MEAL_PLAN_3.band.lanes[0]?.userId ?? ''}`);
    expect(over).toBeOnTheScreen();
    expect(screen.getAllByTestId('time-band-clash').at(-1)).toHaveStyle({
      backgroundColor: color.warning,
      borderColor: color.surface,
    });
    expect(screen.queryByText(/겹쳐요|늦어요|안 돼요/u)).toBeNull();
  });

  it('keeps a short overlap at least 6 points wide', async () => {
    await show(at('12:45'), at('13:05'));

    expect(screen.getAllByTestId('time-band-clash').at(-1)).toHaveStyle({ minWidth: 6 });
  });
});

describe('A span clear of the User’s own items', () => {
  it('draws nothing over the band', async () => {
    await show(at('12:33'), at('12:59'));

    expect(screen.queryByTestId('time-band-red')).toBeNull();
  });

  it('draws nothing over the band for a Friend’s stretch alone once it is let go', async () => {
    await show(at('11:55'), at('12:25'));

    expect(screen.queryByTestId('time-band-red')).toBeNull();
  });
});
