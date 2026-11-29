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
 ******************************************************************************/

import { type ReactElement, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { newIdempotencyKey } from '@/api/idempotency-key';
import type { SubQuestContent } from '@/api/room-types';
import type { SubQuest } from '@/api/types';
import { useIsFocused } from 'expo-router';
import {
  BottomSheet,
  color,
  font,
  Icon,
  SheetScroll,
  SheetTitle,
  space,
  StepRound,
  type StepStand,
} from '@/design-system';
import { type PointOnMap, pointOnMap } from '@/features/places/point-on-map';
import { ownTitle, type PlanStepView, type RoomView, stepLine } from '@/features/quests/room-adapter';
import { PlaceWords, usePlaceOnMap } from '../place-map/place-on-map-sheet';
import { PlanForm } from './plan-form';
import { SectionTitle } from './section-title';
import { TextRow } from './text-row';
import type { RoomActions } from './use-room-actions';

interface PlanSectionProps {
  room: RoomView;
  actions: RoomActions;
}

// The sheet that is open: a new Sub Quest with the key kept for the retries of that one add, or the one edited.
type Editing = { kind: 'add'; key: string } | { kind: 'edit'; subQuest: SubQuest } | null;

// What the help's "?" said, each where it belongs (P06 ticket 90).
export const NOTIFIES = '저장하면 다른 멤버에게 알림이 가요';
export const FOLLOWS_EVENT = '행사 일정이라 행사를 따라가요';

function standOf({ next, over }: PlanStepView): StepStand {
  if (over) {
    return 'over';
  }
  return next ? 'now' : 'ahead';
}

interface StepProps {
  step: PlanStepView;
  number: number;
  questTitle: string;
  // Set when the User may change the step: the whole row opens its sheet.
  onEdit: (() => void) | null;
  // A place picked on the map opens it on a small map (P06 ticket 27).
  onPlace: (point: PointOnMap) => void;
}

// The step's grey line, its place pressable when it was picked on the map.
function StepLine({ step, onPlace }: Pick<StepProps, 'step' | 'onPlace'>): ReactElement {
  const { subQuest, time, place } = step;
  const point = place === '' ? null : pointOnMap(subQuest.place);
  if (point === null) {
    return <Text style={styles.line}>{stepLine(step)}</Text>;
  }
  return (
    <PlaceWords onOpen={onPlace} point={point}>
      {(link) => <Text style={[styles.line, link && styles.link]}>{stepLine({ time, place })}</Text>}
    </PlaceWords>
  );
}

// A numbered row: the step's name, then one grey line "오늘 15:00–16:00 · 제2공학관". A name that only repeats the
// Quest's title is left out, and the line takes its place. The round's look says whether it is next or behind.
function Step({ step, number, questTitle, onEdit, onPlace }: StepProps): ReactElement {
  const name = ownTitle(step, questTitle);
  const event = step.subQuest.attending;
  const words = (
    <>
      <StepRound number={number} stand={standOf(step)} />
      <View style={[styles.words, step.over && styles.over]}>
        {name === null ? null : <Text style={styles.name}>{name}</Text>}
        <StepLine onPlace={onPlace} step={step} />
        {event ? <Text style={styles.caption}>{FOLLOWS_EVENT}</Text> : null}
      </View>
    </>
  );
  if (onEdit === null) {
    return (
      <View style={styles.step} testID="plan-step">
        {words}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityHint="일정 수정"
      accessibilityLabel={`${String(number)} ${name ?? ''} ${stepLine(step)}`.replaceAll(/\s+/gu, ' ').trim()}
      accessibilityRole="button"
      onPress={onEdit}
      style={({ pressed }) => [styles.step, pressed && styles.pressed]}
      testID="plan-step"
    >
      {words}
      <Icon color={color.inkSubtle} name="chevronRight" size={16} />
    </Pressable>
  );
}

interface SheetProps extends PlanSectionProps {
  editing: Editing;
  onClose: () => void;
}

// Adds the new step, with its key kept for the retries of that one add, or changes the one edited.
function saveStep(
  actions: RoomActions,
  questId: string,
  editing: NonNullable<Editing>,
  content: SubQuestContent,
): Promise<boolean> {
  return editing.kind === 'add'
    ? actions.addSubQuest(questId, content, editing.key)
    : actions.editSubQuest(questId, editing.subQuest.id, content);
}

// 일정 추가 or 일정 수정 in the shared bottom sheet: the form, what saving does, and a quiet 일정 삭제 at its foot. A step
// is deleted at once, without a question, as before.
function StepSheet({ room, actions, editing, onClose }: SheetProps): ReactElement {
  const questId = room.quest.id;
  // The map that 어디서 opens is pushed over the room: the sheet gives way to it and keeps what was typed.
  const inFront = useIsFocused();
  const name = editing?.kind === 'edit' ? '일정 수정' : '일정 추가';
  return (
    <BottomSheet
      head={<SheetTitle>{name}</SheetTitle>}
      hidden={!inFront}
      label={name}
      onClose={onClose}
      open={editing !== null}
      testID="step-sheet"
    >
      {editing === null ? null : (
        <SheetScroll keyboardShouldPersistTaps="handled" style={styles.scroll}>
          <View style={styles.sheet}>
            <PlanForm
              editing={editing.kind === 'edit' ? editing.subQuest : null}
              key={editing.kind === 'edit' ? editing.subQuest.id : editing.key}
              onCancel={onClose}
              onSave={async (content) => {
                const saved = await saveStep(actions, questId, editing, content);
                if (saved) {
                  onClose();
                }
                return saved;
              }}
            />
            {room.quest.holders.length > 1 ? <Text style={styles.caption}>{NOTIFIES}</Text> : null}
            {editing.kind === 'edit' ? (
              <TextRow
                onPress={() => {
                  onClose();
                  void actions.cancelSubQuest(questId, editing.subQuest);
                }}
                icon="trash"
                tone="danger"
              >
                일정 삭제
              </TextRow>
            ) : null}
          </View>
        </SheetScroll>
      )}
    </BottomSheet>
  );
}

// The room's `일정`: the Sub Quests as numbered rows, each opening its sheet for whoever may change the plan, then
// "+ 일정 추가". A step that follows a Global Event takes no change.
export function PlanSection({ room, actions }: PlanSectionProps): ReactElement {
  const { quest, plan, editsPlan } = room;
  const [editing, setEditing] = useState<Editing>(null);
  const placeOnMap = usePlaceOnMap();
  return (
    <View accessibilityLabel="일정" style={styles.section}>
      <SectionTitle>일정</SectionTitle>
      {plan.length === 0 ? <Text style={styles.empty}>일정 없음</Text> : null}
      {plan.map((step, index) => (
        <Step
          key={step.subQuest.id}
          number={index + 1}
          onEdit={
            editsPlan && !step.subQuest.attending
              ? () => {
                  setEditing({ kind: 'edit', subQuest: step.subQuest });
                }
              : null
          }
          onPlace={placeOnMap.open}
          questTitle={quest.title}
          step={step}
        />
      ))}
      {placeOnMap.sheet}
      {editsPlan ? (
        <TextRow
          onPress={() => {
            setEditing({ kind: 'add', key: newIdempotencyKey() });
          }}
        >
          + 일정 추가
        </TextRow>
      ) : null}
      {editsPlan ? (
        <StepSheet
          actions={actions}
          editing={editing}
          onClose={() => {
            setEditing(null);
          }}
          room={room}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: space[1] },
  empty: { paddingVertical: space[2], fontFamily: font.medium, fontSize: 14, lineHeight: 20, color: color.inkSubtle },
  step: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: 56, paddingVertical: space[2] },
  pressed: { opacity: 0.6 },
  over: { opacity: 0.55 },
  words: { flex: 1, gap: 2 },
  name: { fontFamily: font.semiBold, fontSize: 15, lineHeight: 22, color: color.ink },
  line: { fontFamily: font.regular, fontSize: 13, lineHeight: 18, color: color.inkMuted },
  // A place picked on the map, which opens it, in the 행사 line's blue (P06 ticket 27).
  link: { color: color.blue600 },
  caption: { fontFamily: font.regular, fontSize: 12, lineHeight: 16, color: color.inkFaint },
  sheet: { gap: space[2], paddingHorizontal: space[5] },
  scroll: { flexShrink: 1 },
});
