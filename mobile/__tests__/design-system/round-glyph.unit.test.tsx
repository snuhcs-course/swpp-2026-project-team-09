/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen } from '@testing-library/react-native';

import { Avatar } from '@/design-system/avatar';
import { BottomNav } from '@/design-system/bottom-nav';
import { OFFICIAL_RECRUITING } from '@/api/mock/data/finding';
import type { OfficialRecruiting } from '@/api/quest-parts-types';
import { MapStudyCluster } from '@/design-system/map-study-cluster';
import { MapPerson } from '@/design-system/map-person';
import { MarkBadges } from '@/design-system/map-mark-badges';
import { MapTutorialStep } from '@/design-system/map-tutorial-pin';
import { SegmentedTabs } from '@/design-system/segmented-tabs';
import { QuestSteps } from '@/screens/main/answer/quest-steps';
import { ReplySteps } from '@/screens/main/answer/reply-steps';
import { OfficialBanner } from '@/screens/party/official-banner';

// P06 ticket 93: on the user's phone (Samsung, font size capped at 1.3) the digit in a round sat a little below its
// middle: the 파티 tab's "초대 1" and "내 파티 9", and the bottom bar's "1" on 오늘. A number or one glyph in a round or
// pill of a fixed size is drawn as `RoundNumber` already drew the map's numbers (P04 ticket 88): not grown with the
// font, which would make its line taller than the round, and centred both ways without Android's font padding, which
// lowers the glyph. Every such round takes it from `RoundGlyph`: the tutorial's numbers and a 파티 card's waiting
// count too, which their screens' own tests render.

// The official banner turns only while its screen is in focus; here it stands alone.
jest.mock('expo-router', () => ({ router: { push: jest.fn() }, useIsFocused: (): boolean => true }));

type Shown = ReturnType<typeof screen.getByText>;

// A glyph centred in a line as high as its round's inside, at any font size.
function expectCentredIn(glyph: Shown, inside: number): void {
  expect(glyph).toHaveProp('allowFontScaling', false);
  expect(glyph).toHaveStyle({
    height: inside,
    lineHeight: inside,
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
  });
}

// Partitions: a tab's grey count and its red one; the bottom bar's count and the round tab's ringed one; the map's
// count badge and a study cluster's count; a step's number; a reply's step number; the "+" of a person who can be
// added; a tutorial step's number on the map; the official banner's place in a pill; a person's initials. Expected
// values: each round's height less its ring.
describe('a count in a round', () => {
  it('is centred in the 파티 tab’s counts, "내 파티 9" and "초대 1"', async () => {
    const segments = [
      { key: 'mine', label: '내 파티', count: 9 },
      { key: 'invited', label: '초대', count: 1, alert: true },
    ];
    await render(<SegmentedTabs onSelect={jest.fn<void, [string]>()} segments={segments} selected="mine" />);

    expectCentredIn(screen.getByText('9'), 20);
    expectCentredIn(screen.getByText('1'), 20);
  });

  it('is centred in the bottom bar’s red count, and in the round tab’s ringed one', async () => {
    const items = [
      { icon: 'map', label: '지도' },
      { icon: 'users', label: '오늘', badge: 1 },
      { icon: 'user', label: 'AI', round: true, badge: 12 },
    ] as const;
    await render(<BottomNav active={0} items={items} />);

    expectCentredIn(screen.getByText('1'), 16);
    expectCentredIn(screen.getByText('9+'), 16);
  });

  it('is centred in the map’s count badge and a study cluster’s count', async () => {
    // The count's dark pill is 18 high across its white edge of 1.5 (P06-129).
    await render(<MarkBadges count={4} />);
    expectCentredIn(screen.getByText('4'), 15);

    await render(<MapStudyCluster count={7} />);
    expectCentredIn(screen.getByText('7'), 30);
  });
});

describe('a number or initials in a round', () => {
  it('is centred in a step’s number', async () => {
    const steps = [
      { id: 's1', title: '301동식당에서 식사', startsAt: '2026-11-30T11:30:00+09:00' },
      { id: 's2', title: '302동 앞에서 만나기', startsAt: '2026-11-30T12:30:00+09:00' },
    ];
    await render(<QuestSteps steps={steps} />);

    expectCentredIn(screen.getByText('2'), 22);
  });

  it('is centred in a reply’s step number', async () => {
    const step = {
      place: null,
      from: null,
      startAt: null,
      endAt: null,
      status: 'shown',
      reason: null,
      shows: null,
    } as const;
    const steps = [
      { ...step, kind: 'seat', title: '7층 7A 열람실 2 구역' },
      { ...step, kind: 'room', title: '스터디룸 3' },
    ] as const;
    await render(<ReplySteps steps={steps} />);

    expectCentredIn(screen.getByText('2'), 20);
  });

  it('is centred in the "+" of a person who can be added', async () => {
    // P06-143: the glyph badge is 16 across its white edge of 2.
    await render(<MapPerson badge="add" name="김민준" tone="free" />);

    expectCentredIn(screen.getByText('+'), 12);
  });
});

describe('a number or a mark in a round of a map or a banner', () => {
  it('is centred in a tutorial step’s number on the map', async () => {
    await render(<MapTutorialStep ink="#123456" shape="step" words="2" />);

    expectCentredIn(screen.getByText('2'), 22);
  });

  it('is centred in the official banner’s "1 / 3"', async () => {
    const recruiting: OfficialRecruiting[] = [];
    for (const one of OFFICIAL_RECRUITING) {
      recruiting.push({ ...one, joined: false });
    }
    await render(<OfficialBanner onOpen={jest.fn<void, [OfficialRecruiting]>()} recruiting={recruiting} />);

    expectCentredIn(screen.getByText(`1 / ${String(recruiting.length)}`), 28);
  });

  it('is centred in a person’s initials', async () => {
    await render(<Avatar name="김민수" size="md" />);

    expectCentredIn(screen.getByText('민수'), 40);
  });
});
