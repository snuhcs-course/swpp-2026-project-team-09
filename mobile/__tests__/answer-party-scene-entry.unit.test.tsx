/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, userEvent, within } from '@testing-library/react-native';
import { type ReactElement, type ReactNode, useState } from 'react';
import { ToastProvider } from '@/design-system';

import type { AnswerReply, Plan } from '@/api/assistant-types';
import { EVENTS_ANSWER } from '@/api/mock/data/events-answer';
import { QUESTS_ANSWER } from '@/api/mock/data/quests-answer';
import type { ShownRecruitingQuest } from '@/api/quest-parts-types';
import { drawingOf } from '@/features/assistant/answer-marks';
import type { PlanInvitation } from '@/features/assistant/use-plan-invitation';
import type { ShownAnswer } from '@/features/assistant/use-shown-answer';
import { MealList } from '@/screens/main/answer/meal-list';
import { RowFourButtons } from '@/screens/main/answer/row-four-buttons';
import { ignoreMark, withMealMenu } from '@/screens/main/answer-presses';
import { openCardDetail } from '@/screens/main/card-detail';
import { seen } from './support/answer-marks';

jest.mock('@/screens/main/card-detail', () => ({ openCardDetail: jest.fn() }));
import { NO_ANSWER } from './support/no-answer';

// The user's phone, 2026-11-30 ("갈 파티 있어?"): a 파티 answer's chosen label on the map opened nothing, and its list's
// rows only chose a Plan, so its 파티's scene opened from the chat's post cards alone. Now the row already chosen and the
// chosen Plan's mark open that scene, as a post card does; an events answer keeps what it did. A dropped 파티's line
// names the thing it speaks of once, by its title, for a 파티 and an event alike.

type Open = (quest: ShownRecruitingQuest) => void;

function firstOf(answer: AnswerReply): Plan {
  const plan = answer.plans[0];
  if (plan === undefined) {
    throw new Error('The stored 파티 answer has no Plan');
  }
  return plan;
}

const FIRST = firstOf(QUESTS_ANSWER);
const SECOND: Plan = { ...FIRST, id: 'second-party', title: '테니스 칠 사람' };
// The stored 파티 answer with a second Plan, whose Quest it shares.
const PARTIES: AnswerReply = { ...QUESTS_ANSWER, plans: [FIRST, SECOND] };

function Providers({ children }: { children: ReactNode }): ReactElement {
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }));
  return (
    <QueryClientProvider client={client}>
      <ToastProvider>{children}</ToastProvider>
    </QueryClientProvider>
  );
}

function listShown(show: (planId: string) => void, openScene: Open): Parameters<typeof MealList>[0]['shown'] {
  return { index: 0, openMenu: ignoreMark, show, chooseKind: ignoreMark, change: ignoreMark, openScene };
}

// Partitions: the chosen row, another row, an events answer's chosen row. Expected values: the stored Plan's Quest.
describe("a 파티 answer's list", () => {
  it("opens the chosen row's 파티 in its scene", async () => {
    const show = jest.fn<undefined, [string]>();
    const openScene = jest.fn<undefined, [ShownRecruitingQuest]>();
    await render(<MealList answer={PARTIES} busy={false} shown={listShown(show, openScene)} />, { wrapper: Providers });

    await userEvent.setup().press(screen.getByTestId('meal-row-1'));

    expect(openScene).toHaveBeenCalledWith({ ...FIRST.quest, faces: [] });
    expect(show).not.toHaveBeenCalled();
  });

  it('ends the chosen row alone with "›"', async () => {
    await render(<MealList answer={PARTIES} busy={false} shown={listShown(ignoreMark, ignoreMark)} />, {
      wrapper: Providers,
    });

    expect(within(screen.getByTestId('meal-row-1')).getByText('›')).toBeVisible();
    expect(within(screen.getByTestId('meal-row-2')).queryByText('›')).toBeNull();
  });

  it('only chooses a row not chosen yet', async () => {
    const show = jest.fn<undefined, [string]>();
    const openScene = jest.fn<undefined, [ShownRecruitingQuest]>();
    await render(<MealList answer={PARTIES} busy={false} shown={listShown(show, openScene)} />, { wrapper: Providers });

    await userEvent.setup().press(screen.getByTestId('meal-row-2'));

    expect(show).toHaveBeenCalledWith('second-party');
    expect(openScene).not.toHaveBeenCalled();
  });

  it('opens an events answer\'s chosen event, its row with "›" (P05 ticket 117)', async () => {
    const show = jest.fn<undefined, [string]>();
    const openScene = jest.fn<undefined, [ShownRecruitingQuest]>();
    await render(<MealList answer={EVENTS_ANSWER} busy={false} shown={listShown(show, openScene)} />, {
      wrapper: Providers,
    });

    await userEvent.setup().press(screen.getByTestId('meal-row-1'));

    expect(show).not.toHaveBeenCalled();
    expect(openScene).not.toHaveBeenCalled();
    expect(openCardDetail).toHaveBeenCalledWith({ action: 'event', eventId: EVENTS_ANSWER.plans[0]?.id });
    expect(within(screen.getByTestId('meal-row-1')).getByText('›')).toBeVisible();
  });
});

// Partitions: a 파티 answer's pick, an events answer's. Expected values: the stored Plan's Quest; the event's id.
function press(answer: AnswerReply, openScene: Open, onMark: () => void): void {
  const control = { answer: { answer, plan: answer.plans[0] ?? null, openMenu: ignoreMark, openScene } };
  withMealMenu(control, onMark)('answer:pick', { latitude: 0, longitude: 0 });
}

describe("a 파티 answer's chosen mark", () => {
  it('opens its 파티 in its scene, its label ending with "›"', () => {
    const openScene = jest.fn<undefined, [ShownRecruitingQuest]>();
    const onMark = jest.fn<undefined, []>();

    press(PARTIES, openScene, onMark);

    expect(openScene).toHaveBeenCalledWith({ ...FIRST.quest, faces: [] });
    expect(onMark).not.toHaveBeenCalled();
    expect(seen(drawingOf(PARTIES, 0), 'answer:pick').label?.title).toBe(`${FIRST.scene.places[0]?.tag ?? ''} ›`);
  });

  it("opens the event's detail sheet on an events answer's, no box over the map (P05 ticket 117)", () => {
    const openScene = jest.fn<undefined, [ShownRecruitingQuest]>();
    const onMark = jest.fn<undefined, []>();

    press(EVENTS_ANSWER, openScene, onMark);

    expect(openScene).not.toHaveBeenCalled();
    expect(onMark).not.toHaveBeenCalled();
    expect(openCardDetail).toHaveBeenCalledWith({ action: 'event', eventId: EVENTS_ANSWER.plans[0]?.id });
  });
});

const INVITATION: PlanInvitation = {
  sending: false,
  made: null,
  standings: new Map(),
  invite: ignoreMark,
  again: ignoreMark,
  dropping: false,
  change: ignoreMark,
  changing: false,
  changed: null,
  refused: null,
  leave: ignoreMark,
  left: null,
};

function shownWith(dropped: AnswerReply['dropped'], source: AnswerReply = PARTIES): ShownAnswer {
  const answer: AnswerReply = { ...source, dropped };
  return { ...NO_ANSWER, source: answer, answer, plan: source.plans[0] ?? null, index: 0 };
}

async function renderDropped(dropped: AnswerReply['dropped'], source?: AnswerReply): Promise<void> {
  await render(<RowFourButtons busy={false} invitation={INVITATION} shown={shownWith(dropped, source)} />, {
    wrapper: Providers,
  });
}

// PR 905's review: the main server's reason for a dropped event already begins with its title (event-answer.ts
// droppedOf), a dropped 파티's does not (quest-answer.ts droppedOf), and both send the title. Partitions: a 파티 with its
// title, one from a main server that sends none, an event whose reason names it, two 파티 dropped for one reason.
// Expected values: the thing named once by its title, then the main server's reason.
describe("a dropped candidate's line", () => {
  const reason = QUESTS_ANSWER.dropped[0]?.reason ?? '';
  const place = QUESTS_ANSWER.dropped[0]?.place ?? { placeId: null, label: '체육관', latitude: 0, longitude: 0 };

  it('names a 파티 by its title before its reason', async () => {
    await renderDropped([{ place, reason, title: '[Alpha] 배드민턴 같이 칠 사람' }]);

    expect(screen.getByText(`[Alpha] 배드민턴 같이 칠 사람 · ${reason}`)).toBeVisible();
  });

  it('says the reason alone without a title', async () => {
    await renderDropped(QUESTS_ANSWER.dropped);

    expect(screen.getByText(reason)).toBeVisible();
  });

  it('names an event once, as its reason already does', async () => {
    await renderDropped([{ place, reason: '채용박람회 · 14:05에야 도착해요', title: '채용박람회' }], EVENTS_ANSWER);

    expect(screen.getByText('채용박람회 · 14:05에야 도착해요')).toBeVisible();
    expect(screen.queryByText(/채용박람회 · 채용박람회/u)).toBeNull();
  });

  it('draws two 파티 dropped for one reason as two lines', async () => {
    await renderDropped([
      { place, reason, title: '배드민턴' },
      { place, reason, title: '테니스' },
    ]);

    expect(screen.getByText(`배드민턴 · ${reason}`)).toBeVisible();
    expect(screen.getByText(`테니스 · ${reason}`)).toBeVisible();
  });
});
