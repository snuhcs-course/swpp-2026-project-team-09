/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-12-07  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { router, useLocalSearchParams } from 'expo-router';
import { type ReactElement, useCallback } from 'react';
import { TabTourGround } from '@/features/tour/use-tab-tours';
import { EventsScreen } from '@/screens/events/events-screen';

// The 행사 tab. `/events?focus=<id>` opens it marked at one Global Event.
export default function EventsRoute(): ReactElement {
  const { focus } = useLocalSearchParams<{ focus?: string }>();
  const onFocused = useCallback(() => {
    router.setParams({ focus: undefined });
  }, []);
  return (
    <TabTourGround tab="events">
      <EventsScreen focus={focus} onFocused={onFocused} />
    </TabTourGround>
  );
}
