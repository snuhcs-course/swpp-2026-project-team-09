/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by Jaehyun0320
 * 2026-12-07  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { TabTourGround } from '@/features/tour/use-tab-tours';
import { TodayScreen } from '@/screens/today/today-screen';

// The 오늘 tab (A04 ticket 10): what waits for the User's answer, today's Quests and the newest kept Notifications.
export default function TodayRoute(): ReactElement {
  return (
    <TabTourGround tab="today">
      <TodayScreen />
    </TabTourGround>
  );
}
