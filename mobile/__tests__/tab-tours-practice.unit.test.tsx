/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 * 2026-12-07  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import AsyncStorage from '@react-native-async-storage/async-storage';
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { act, render, renderHook, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { type ReactElement, type ReactNode, useEffect } from 'react';
import { tabSteps } from '@/features/tour/tab-tours';
import { versionsBusy, whenVersionsSettle } from '@/features/timetable/versions';
import type { TourTab } from '@/features/tour/tab-tours';
import {
  type TabPractice,
  TabTourGround,
  type TabTours,
  TabToursProvider,
  useTabTour,
  useTabTours,
} from '@/features/tour/use-tab-tours';
import { readSeenSteps } from '@/storage/tab-tours';
import { noteTabTourEnded, noteTabTourShown } from '@/telemetry';

// A tab's own tour and Practice (P09 ticket 11), with stand-ins for Practice, the router and the usage events: the
// tour starts Practice before its first step and ends it with its end, is one pass over the tab's steps, and is seen
// once it ends, however it ends. Only the tab whose tour runs is drawn anew, over Practice's cache; and a tour waits
// for a change of timetable versions.

jest.mock('expo-router', () => ({
  router: { navigate: jest.fn() },
  useIsFocused: (): boolean => true,
}));
jest.mock('@/auth/sign-in', () => ({ myUserId: (): string => 'u1' }));
jest.mock('@/telemetry', () => ({ noteTabTourShown: jest.fn(), noteTabTourEnded: jest.fn() }));
jest.mock('@/features/timetable/versions', () => ({ versionsBusy: jest.fn(), whenVersionsSettle: jest.fn() }));

// What happened, in order: Practice's start and end, and the usage events.
let told: string[] = [];
const practice: TabPractice = {
  cache: null,
  round: 0,
  start: (inPlace): void => {
    told.push(inPlace ? 'practice on' : 'practice on, every screen anew');
    practice.cache = new QueryClient();
    practice.round += 1;
  },
  end: (): void => {
    told.push('practice off');
    practice.cache = null;
  },
};

beforeEach(async () => {
  await AsyncStorage.clear();
  told = [];
  practice.cache = null;
  jest.mocked(versionsBusy).mockReturnValue(false);
  jest.mocked(whenVersionsSettle).mockResolvedValue();
  jest.mocked(router.navigate).mockClear();
  jest.mocked(noteTabTourShown).mockImplementation((tab, step) => {
    told.push(`shown ${tab} ${String(step)}`);
  });
  jest.mocked(noteTabTourEnded).mockImplementation((tab, step) => {
    told.push(`ended ${tab} ${String(step)}`);
  });
});

function within(idle: boolean): ({ children }: { children: ReactNode }) => ReactElement {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return function Wrapper({ children }) {
    return (
      <QueryClientProvider client={client}>
        <TabToursProvider idle={idle} kept={{ state: 'declined' }} practice={practice}>
          {children}
        </TabToursProvider>
      </QueryClientProvider>
    );
  };
}

// The tours once what the phone keeps is read.
async function tours(idle = true): Promise<{ current: TabTours }> {
  const { result } = await renderHook(() => useTabTours(), { wrapper: within(idle) });
  await waitFor(() => {
    expect(result.current?.wanted('party')).toBe(idle);
  });
  return {
    get current(): TabTours {
      if (result.current === null) {
        throw new Error('The tours are read inside their provider');
      }
      return result.current;
    },
  };
}

async function press(does: () => void): Promise<void> {
  await act(async () => {
    does();
    await Promise.resolve();
  });
}

describe('a tab’s own tour on its visit', () => {
  it('starts Practice, then its first step, and wants no second tour while it runs', async () => {
    const result = await tours();
    await press(() => {
      result.current.visit('party');
    });

    expect(told).toEqual(['practice on', 'shown party 0']);
    expect(result.current.run).toEqual({ tab: 'party', at: 0 });
    expect(result.current.wanted('party')).toBe(false);
    expect(result.current.wanted('events')).toBe(false);
    // A second visit, as of the screens drawn anew over Practice, starts nothing.
    await press(() => {
      result.current.visit('party');
    });
    expect(told).toHaveLength(2);
  });

  it('goes through every step in one pass, then ends Practice and is seen', async () => {
    const result = await tours();
    await press(() => {
      result.current.visit('party');
    });
    await press(() => {
      result.current.next();
    });
    await press(() => {
      result.current.next();
    });
    expect(result.current.run).toEqual({ tab: 'party', at: 2 });
    await press(() => {
      result.current.next();
    });

    expect(told).toEqual([
      'practice on',
      'shown party 0',
      'shown party 1',
      'shown party 2',
      'ended party 2',
      'practice off',
    ]);
    expect(result.current.run).toBeNull();
    expect(result.current.wanted('party')).toBe(false);
    expect(result.current.wanted('events')).toBe(true);
    expect([...(await readSeenSteps('u1'))]).toEqual(tabSteps('party'));
  });
});

describe('a tab’s own tour that ends early or may not start', () => {
  it('is seen whole when it ends at its first step, as by 건너뛰기, and its end is told before Practice ends', async () => {
    const result = await tours();
    await press(() => {
      result.current.visit('me');
    });
    await press(() => {
      result.current.end();
    });

    expect(told).toEqual(['practice on', 'shown me 0', 'ended me 0', 'practice off']);
    expect(result.current.wanted('me')).toBe(false);
    expect([...(await readSeenSteps('u1'))]).toEqual(tabSteps('me'));
    // An end with no tour running does nothing.
    await press(() => {
      result.current.end();
    });
    expect(told).toHaveLength(4);
  });

  it('starts nothing while the Tour’s own sheets or steps are up', async () => {
    const result = await tours(false);
    await press(() => {
      result.current.visit('party');
    });

    expect(told).toEqual([]);
    expect(result.current.run).toBeNull();
  });
});

describe('a replay from 내 정보', () => {
  it('wants a tab’s tour again though it was seen, brings its tab to the front, and is over with its visit', async () => {
    const result = await tours();
    await press(() => {
      result.current.visit('today');
    });
    await press(() => {
      result.current.end();
    });
    expect(result.current.wanted('today')).toBe(false);

    await press(() => {
      result.current.replay('today');
    });
    expect(router.navigate).toHaveBeenCalledWith('/today');
    expect(result.current.asks).toBe(1);
    expect(result.current.wanted('today')).toBe(true);

    told = [];
    await press(() => {
      result.current.visit('today');
    });
    expect(told).toEqual(['practice on', 'shown today 0']);
    await press(() => {
      result.current.end();
    });
    expect(result.current.wanted('today')).toBe(false);
  });
});

// How often each stand-in screen was drawn anew, and the query cache each stands over.
let drawn: Record<string, number> = {};
let over: Record<string, QueryClient> = {};

function Screen({ name, tour }: { name: string; tour?: TourTab }): ReactElement | null {
  over[name] = useQueryClient();
  useEffect(() => {
    drawn[name] = (drawn[name] ?? 0) + 1;
  }, [name]);
  return tour === undefined ? null : <Touring tab={tour} />;
}

function Touring({ tab }: { tab: TourTab }): null {
  useTabTour(tab);
  return null;
}

// The tours as a screen under the provider reads them.
let read: TabTours | null = null;

function Reader(): null {
  read = useTabTours();
  return null;
}

async function tabs(): Promise<void> {
  drawn = {};
  over = {};
  const Wrapper = within(true);
  await render(
    <Wrapper>
      <Reader />
      <Screen name="map" />
      <TabTourGround tab="party">
        <Screen name="party" tour="party" />
      </TabTourGround>
      <TabTourGround tab="events">
        <Screen name="events" />
      </TabTourGround>
    </Wrapper>,
  );
}

describe('the screens during a tab’s own tour', () => {
  it('draws only the tour’s tab anew, over Practice’s cache, and again over the real one at its end', async () => {
    await tabs();
    await waitFor(() => {
      expect(told).toEqual(['practice on', 'shown party 0']);
    });
    const real = over.map;

    expect(drawn).toEqual({ map: 1, party: 2, events: 1 });
    expect(over.party).toBe(practice.cache);
    expect(over.events).toBe(real);
    expect(over.map).toBe(real);

    await press(() => {
      read?.end();
    });
    expect(drawn).toEqual({ map: 1, party: 3, events: 1 });
    expect(over.party).toBe(real);
    expect(told.at(-1)).toBe('practice off');
  });
});

// A change of timetable versions that lasts until `end`.
function held(): { done: Promise<void>; end: () => void } {
  const ends: (() => void)[] = [];
  const done = new Promise<void>((resolve) => {
    ends.push(resolve);
  });
  return {
    done,
    end: (): void => {
      ends[0]?.();
    },
  };
}

describe('a tab’s own tour while the timetable versions change', () => {
  it('waits for the change, then starts', async () => {
    const change = held();
    jest.mocked(versionsBusy).mockReturnValue(true);
    jest.mocked(whenVersionsSettle).mockReturnValue(change.done);
    await tabs();
    await waitFor(() => {
      expect(read?.wanted('party')).toBe(true);
    });
    expect(told).toEqual([]);
    expect(drawn.party).toBe(1);

    jest.mocked(versionsBusy).mockReturnValue(false);
    await press(change.end);
    await waitFor(() => {
      expect(told).toEqual(['practice on', 'shown party 0']);
    });
  });
});
