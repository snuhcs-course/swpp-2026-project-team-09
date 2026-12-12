/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-07  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import AsyncStorage from '@react-native-async-storage/async-storage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react-native';
import type { ReactElement, ReactNode } from 'react';
import { setPracticeOn } from '@/api/practice-on';
import { madeQuestIdsQuery, useDropMadeQuests, useKeepMadeQuest } from '@/features/assistant/made-quest-ids';
import { keep, readKeptAfterChanges } from '@/storage/kept';

// The ids of the Quests made from a Plan that the phone keeps, in the Tour's Practice (P09 ticket 14): Practice's
// Quests are examples, so every kept id looks ended there. The phone's ids stay as they are while Practice is on, and
// only what the app holds changes.

const MINE = ['quest-of-mine', 'another-of-mine'];

let client: QueryClient;

beforeEach(async () => {
  await AsyncStorage.clear();
  await keep({ madeQuests: MINE });
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(madeQuestIdsQuery.queryKey, MINE);
});

afterEach(() => {
  setPracticeOn(false);
  client.clear();
});

function Wrapper({ children }: { children: ReactNode }): ReactElement {
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

// The ids on the phone once every change was written, and those the app holds.
async function ids(): Promise<{ phone: string[]; app: string[] | undefined }> {
  // A change is written after the turn that asked for it.
  await act(async () => {
    await new Promise<void>((resolve) => {
      setImmediate(resolve);
    });
  });
  return { phone: (await readKeptAfterChanges()).madeQuests, app: client.getQueryData(madeQuestIdsQuery.queryKey) };
}

describe('the kept ids of made Quests, while Practice is on', () => {
  it('keeps the phone’s ids when Practice’s Quests make them look ended', async () => {
    setPracticeOn(true);
    const { result } = await renderHook(() => useDropMadeQuests(), { wrapper: Wrapper });

    await act(() => {
      result.current(MINE);
    });

    expect(await ids()).toEqual({ phone: MINE, app: [] });
  });

  it('does not write the id of a Quest made in Practice to the phone', async () => {
    setPracticeOn(true);
    const { result } = await renderHook(() => useKeepMadeQuest(), { wrapper: Wrapper });

    await act(() => {
      result.current('made-in-practice');
    });

    expect(await ids()).toEqual({ phone: MINE, app: [...MINE, 'made-in-practice'] });
  });
});

describe('the kept ids of made Quests, outside Practice', () => {
  it('drops the ended ids from the phone, and keeps a new one', async () => {
    const { result } = await renderHook(() => ({ drop: useDropMadeQuests(), keepMade: useKeepMadeQuest() }), {
      wrapper: Wrapper,
    });

    await act(() => {
      result.current.drop(['quest-of-mine']);
      result.current.keepMade('made-now');
    });

    const kept = ['another-of-mine', 'made-now'];
    expect(await ids()).toEqual({ phone: kept, app: kept });
  });
});
