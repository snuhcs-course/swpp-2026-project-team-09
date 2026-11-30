/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { NavigationContext } from 'expo-router/build/react-navigation/native';
import { use, useCallback, useSyncExternalStore } from 'react';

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
