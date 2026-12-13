/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { act, renderHook } from '@testing-library/react-native';
import type { Place } from '@/api/types';
import type { CardView } from '@/features/map/adapter';
import { pressOnMap } from '@/screens/main/use-main-layers';
import { useSelection } from '@/screens/main/use-selection';
import { forgetUser, POLICY } from '@/telemetry';
import type { FakeClient } from './support/posthog';
import { sentOf, startUsage } from './support/usage-actions';

// `map_marker_pressed` is the map's own press (P08 ticket 22, pull request 1048's review): a card opened from a
// card's row, a Friend's face in a card, the made Quest's line or the context chip selects the same way and is no
// press on the map, so it sends nothing.

const MIN_JUN: CardView = {
  id: 'friend:f1',
  kind: 'friend',
  mark: { type: 'person', id: 'f1', name: '김민준', photo: null, presence: 'on', stale: false },
  marker: { name: '김민준', short: '김민준', count: 0, minutesOld: null },
  subLabel: '컴퓨터공학부 22',
  title: '김민준',
  lines: [],
  primary: { label: '파티 만들기', action: 'not-ready' },
  secondary: null,
  position: { latitude: 37.4598, longitude: 126.9521 },
};
const STUDENT_HALL: Place = { id: 'p63', number: '63', name: '학생회관', latitude: 37.45932, longitude: 126.95058 };
const moved = (): void => {
  // The map is not moved here.
};
const MAP = { camera: null, detail: 'names', fitZoom: null, goTo: moved, moveTo: moved } as const;

let client: FakeClient;

beforeEach(() => {
  client = startUsage();
  POLICY.tabs = true;
});

afterEach(() => {
  POLICY.tabs = false;
  forgetUser();
  delete process.env.EXPO_PUBLIC_POSTHOG_TOKEN;
});

describe('map_marker_pressed', () => {
  it("is sent for the map's own press on a thing and on a building, by its kind", async () => {
    const { result } = await renderHook(() => useSelection([MIN_JUN], true));

    await act(() => {
      result.current.select(MIN_JUN.id, 'map');
    });
    await act(() => {
      result.current.selectPlace(STUDENT_HALL, 'map');
    });

    expect(sentOf(client, 'map_marker_pressed')).toEqual([{ what: 'friend' }, { what: 'building' }]);
  });

  it('is not sent when a card, a chip or a line selects the same thing or Place', async () => {
    const { result } = await renderHook(() => useSelection([MIN_JUN], true));

    await act(() => {
      result.current.select(MIN_JUN.id);
    });
    expect(result.current.selected?.title).toBe('김민준');
    await act(() => {
      result.current.selectPlace(STUDENT_HALL);
    });

    expect(result.current.place).toEqual(STUDENT_HALL);
    expect(sentOf(client, 'map_marker_pressed')).toEqual([]);
  });

  it("the map's press handler says the press is the map's", () => {
    const said: unknown[][] = [];
    const select = (...how: unknown[]): void => {
      said.push(how);
    };

    pressOnMap([MIN_JUN], MAP, { select })(MIN_JUN.id);

    expect(said).toEqual([[MIN_JUN.id, 'map']]);
  });
});
