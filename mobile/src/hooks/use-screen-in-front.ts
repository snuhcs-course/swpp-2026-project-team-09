/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { NavigationContext, NavigationRouteContext } from 'expo-router/build/react-navigation/native';
import { use, useCallback, useEffect, useRef, useSyncExternalStore } from 'react';
import { holdForVisit } from '@/navigation/map-visit';

// Whether the screen that draws the caller is the one in front: false while a screen pushed over it is shown, true
// again once that screen is popped. A tab's screen goes back with the stack screen it stands in. Outside a navigator,
// as in the catalogue and a part's own test, it is always in front. `useIsFocused` would throw there.
export function useScreenInFront(): boolean {
  const navigation = use(NavigationContext);
  const subscribe = useCallback(
    (changed: () => void): (() => void) => {
      if (navigation === undefined) {
        return (): void => {
          // Outside a navigator nothing changes.
        };
      }
      const focus = navigation.addListener('focus', changed);
      const blur = navigation.addListener('blur', changed);
      return (): void => {
        focus();
        blur();
      };
    },
    [navigation],
  );
  const read = (): boolean => navigation?.isFocused() ?? true;
  return useSyncExternalStore(subscribe, read, read);
}

// Calls `onLeft` while `watching` when the caller's screen is left for another of its navigator's tabs, as after
// 파티 올리기 or 보낸 신청 보기, which go to the 파티 tab. A screen pushed over it is not a leaving: back returns to it.
// Nor is a visit to the map (P06-206): what was open stays for the way back, and closes if the visit ends otherwise.
export function useScreenLeft(watching: boolean, onLeft: () => void): void {
  const navigation = use(NavigationContext);
  const route = use(NavigationRouteContext);
  const latest = useRef(onLeft);
  useEffect(() => {
    latest.current = onLeft;
  });
  const left = useRef((): void => {
    latest.current();
  });
  useEffect(() => {
    if (!watching || navigation === undefined || route === undefined) {
      return (): void => {
        // Nothing watched.
      };
    }
    return navigation.addListener('state', () => {
      const state = navigation.getState();
      if (state.type !== 'stack' && state.routes[state.index]?.key !== route.key && !holdForVisit(left.current)) {
        left.current();
      }
    });
  }, [watching, navigation, route]);
}
