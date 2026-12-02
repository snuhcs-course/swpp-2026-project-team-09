/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen } from '@testing-library/react-native';
import type { SubQuest } from '@/api/types';
import { StepRow } from '@/screens/room/plan-step-row';

// The owner's phone, 2026-12-02 (P06 ticket 197): a step's row names it by its title, with "시간 · 장소" under it, as
// the room's rows did; a title that only repeats its place words shows once.
// Partitions: a title the same as the Quest's; a title the same as its place words.

const STEP: SubQuest = {
  id: 's',
  attending: false,
  title: '저녁 약속',
  startsAt: '2026-12-02T18:00:00+09:00',
  endsAt: null,
  place: { placeId: null, label: '학생회관', latitude: null, longitude: null },
  completion: 'by_time',
  cancelled: false,
  ended: false,
};

function view(subQuest: SubQuest): { subQuest: SubQuest; time: string; place: string; next: boolean; over: boolean } {
  return { subQuest, time: '18:00', place: subQuest.place?.label ?? '', next: true, over: false };
}

describe("a step row's name", () => {
  it('is its title, also when it is the Quest’s own', async () => {
    await render(<StepRow number={1} onPlace={null} onPress={null} questTitle="저녁 약속" step={view(STEP)} />);

    expect(screen.getByText('저녁 약속')).toBeVisible();
    expect(screen.getByText('18:00 · 학생회관')).toBeVisible();
  });

  it('is left out when the title only repeats the place words', async () => {
    const plain = { ...STEP, title: '학생회관' };
    await render(<StepRow number={1} onPlace={null} onPress={null} questTitle="저녁 약속" step={view(plain)} />);

    expect(screen.getAllByText(/학생회관/u)).toHaveLength(1);
  });
});
