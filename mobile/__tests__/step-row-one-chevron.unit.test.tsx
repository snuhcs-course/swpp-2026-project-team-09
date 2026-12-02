/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen } from '@testing-library/react-native';
import type { SubQuest } from '@/api/types';
import { StepRow } from '@/screens/room/plan-step-row';

// The user's phone, 2026-12-02 (P06 ticket 180): the event's step in a 모집글 drew two chevrons, the place's (a small
// map) and the row's (the event's detail), which a reader cannot tell apart. One row, one chevron: the event's step
// that opens the event keeps its place as words; without that press it keeps the place's own link.
// Partitions: the event's step with a press; without one.

const STEP: SubQuest = {
  id: 'event',
  attending: true,
  title: '베리타스',
  startsAt: '2026-12-02T10:00:00+09:00',
  endsAt: null,
  place: { placeId: null, label: '68동', latitude: 37.457, longitude: 126.95 },
  completion: 'by_time',
  cancelled: false,
  done: false,
  ended: false,
};

const VIEW = { subQuest: STEP, time: '10:00', place: '68동', next: true, over: false };

function noop(): void {
  // Not looked at.
}

describe("the event's step row", () => {
  it('that takes a press has one chevron, its own, and its place as words', async () => {
    await render(<StepRow number={1} onPlace={noop} onPress={noop} questTitle="파티" step={VIEW} />);

    const [row, ...more] = screen.getAllByRole('button');
    expect(more).toHaveLength(0);
    expect(row).toHaveProp('accessibilityHint', '행사 자세히 보기');
    expect(screen.queryByHintText('지도에서 보기')).toBeNull();
  });

  it('that takes no press keeps the place’s link, with its chevron', async () => {
    await render(<StepRow number={1} onPlace={noop} onPress={null} questTitle="파티" step={VIEW} />);

    const [place, ...more] = screen.getAllByRole('button');
    expect(more).toHaveLength(0);
    expect(place).toHaveProp('accessibilityHint', '지도에서 보기');
  });
});
