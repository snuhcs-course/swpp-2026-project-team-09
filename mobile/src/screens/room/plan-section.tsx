/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-09  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by TaeHyun79
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { space } from '@/design-system';
import { positionOf } from '@/features/quests/adapter';
import { shownWhileOn } from '@/features/quests/kept-step';
import type { RoomView } from '@/features/quests/room-adapter';
import { useVisitOrigin } from '@/navigation/map-visit';
import { openCard } from '@/push/asked-card';
import { OnMapRow } from '../place-map/on-map-row';
import { PlanSteps } from './plan-steps';

// The room's `일정`, to read (P06 ticket 198): the Sub Quests as numbered rows under the Quest's day, changed in 퀘스트
// 수정. The step that follows a Global Event opens the event, and a place picked on the map opens its sheet. Under them
// "지도에서 보기 ›" opens the Quest's card on the map as a visit (P06-206), where the card stands: none for a Quest
// whose shown step has no place on the map, or one marked done.
export function PlanSection({ room }: { room: RoomView }): ReactElement {
  const { quest, plan } = room;
  const origin = useVisitOrigin();
  const onMap = quest.done !== true && positionOf(shownWhileOn(quest, false)) !== null;
  return (
    <View style={styles.section}>
      <PlanSteps event={quest.globalEvent} holder={null} questTitle={quest.title} empty="일정 없음" steps={plan} />
      {onMap ? (
        <OnMapRow
          onPress={() => {
            openCard({ kind: 'party', id: quest.id }, origin());
          }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: space[1] },
});
