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
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { color, font, space } from '@/design-system';
import type { RoomView } from '@/features/quests/room-adapter';
import { PlanSteps, type StepsHolder } from './plan-steps';
import { SectionTitle } from './section-title';
import type { RoomActions } from './use-room-actions';

// What the help's "?" said, each where it belongs (P06 ticket 90).
const NOTIFIES = '저장하면 다른 멤버에게 알림이 가요';

interface PlanSectionProps {
  room: RoomView;
  actions: RoomActions;
}

// The room's steps: each change goes to the main server at once, an add with the key kept for the retries of that one.
function roomHolder({ quest }: RoomView, actions: RoomActions): StepsHolder {
  return {
    save: (editing, content) =>
      editing.kind === 'add'
        ? actions.addSubQuest(quest.id, content, editing.key)
        : actions.editSubQuest(quest.id, editing.subQuest.id, content),
    remove: (subQuest) => {
      void actions.cancelSubQuest(quest.id, subQuest);
    },
    note: quest.holders.length > 1 ? NOTIFIES : null,
  };
}

// The room's `일정`: the Sub Quests as numbered rows, each opening its sheet for whoever may change the plan, then
// "+ 일정 추가". A step that follows a Global Event takes no change.
export function PlanSection({ room, actions }: PlanSectionProps): ReactElement {
  const { quest, plan, editsPlan } = room;
  return (
    <View accessibilityLabel="일정" style={styles.section}>
      <SectionTitle>일정</SectionTitle>
      {plan.length === 0 ? <Text style={styles.empty}>일정 없음</Text> : null}
      <PlanSteps holder={editsPlan ? roomHolder(room, actions) : null} questTitle={quest.title} steps={plan} />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: space[1] },
  empty: { paddingVertical: space[2], fontFamily: font.medium, fontSize: 14, lineHeight: 20, color: color.inkSubtle },
});
