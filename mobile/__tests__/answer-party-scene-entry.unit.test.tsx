/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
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
import { seen } from './support/answer-marks';
import { NO_ANSWER } from './support/no-answer';

// The user's phone, 2026-11-30 ("갈 파티 있어?"): a 파티 answer's chosen label on the map opened nothing, and its list's
// rows only chose a Plan, so its 파티's scene opened from the chat's post cards alone. Now the row already chosen and the
// chosen Plan's mark open that scene, as a post card does; an events answer keeps what it did. A dropped 파티's line
// names the 파티 it speaks of.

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

  it("keeps an events answer's chosen row a choice", async () => {
    const show = jest.fn<undefined, [string]>();
    const openScene = jest.fn<undefined, [ShownRecruitingQuest]>();
    await render(<MealList answer={EVENTS_ANSWER} busy={false} shown={listShown(show, openScene)} />, {
      wrapper: Providers,
    });

    await userEvent.setup().press(screen.getByTestId('meal-row-1'));

    expect(show).toHaveBeenCalledWith(EVENTS_ANSWER.plans[0]?.id);
    expect(openScene).not.toHaveBeenCalled();
    expect(within(screen.getByTestId('meal-row-1')).queryByText('›')).toBeNull();
  });
});

// Partitions: a 파티 answer's pick, an events answer's. Expected values: the stored Plan's Quest; nothing.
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

  it("opens nothing on an events answer's", () => {
    const openScene = jest.fn<undefined, [ShownRecruitingQuest]>();
    const onMark = jest.fn<undefined, []>();

    press(EVENTS_ANSWER, openScene, onMark);

    expect(openScene).not.toHaveBeenCalled();
    expect(onMark).not.toHaveBeenCalled();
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

function shownWith(dropped: AnswerReply['dropped']): ShownAnswer {
  const answer: AnswerReply = { ...PARTIES, dropped };
  return { ...NO_ANSWER, source: answer, answer, plan: FIRST, index: 0 };
}

// Partitions: a dropped 파티 with its title, one from a main server that sends none. Expected values: the stored
// answer's dropped reason, after the title when there is one.
describe("a 파티 answer's dropped line", () => {
  const reason = QUESTS_ANSWER.dropped[0]?.reason ?? '';

  it('names the 파티 by its title before its reason', async () => {
    const dropped = QUESTS_ANSWER.dropped.map((one) => ({ ...one, title: '[Alpha] 배드민턴 같이 칠 사람' }));
    await render(<RowFourButtons busy={false} invitation={INVITATION} shown={shownWith(dropped)} />, {
      wrapper: Providers,
    });

    expect(screen.getByText(`[Alpha] 배드민턴 같이 칠 사람 · ${reason}`)).toBeVisible();
  });

  it('says the reason alone without a title', async () => {
    await render(<RowFourButtons busy={false} invitation={INVITATION} shown={shownWith(QUESTS_ANSWER.dropped)} />, {
      wrapper: Providers,
    });

    expect(screen.getByText(reason)).toBeVisible();
  });
});
