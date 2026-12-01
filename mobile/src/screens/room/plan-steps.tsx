/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useIsFocused } from 'expo-router';
import { Text } from '@/design-system/scaled-text';
import { newIdempotencyKey } from '@/api/idempotency-key';
import type { SubQuestContent } from '@/api/room-types';
import type { SubQuest } from '@/api/types';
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
import type { PickedPlace } from '@/features/places/picked-place';
import { type PointOnMap, pointOnMap } from '@/features/places/point-on-map';
import { ownTitle, type PlanStepView, stepLine } from '@/features/quests/room-adapter';
import { PlaceWords, usePlaceOnMap } from '../place-map/place-on-map-sheet';
import { PlanForm } from './plan-form';
import { TextRow } from './text-row';

// The sheet that is open: a new step with the key kept for the retries of that one add, or the one edited.
export type Editing = { kind: 'add'; key: string } | { kind: 'edit'; subQuest: SubQuest } | null;

const FOLLOWS_EVENT = '행사 일정이라 행사를 따라가요';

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
  // A place picked on the map opens it on a small map (P06 ticket 27); null leaves it plain words.
  onPlace: ((point: PointOnMap) => void) | null;
}

// The step's grey line, its place pressable when it was picked on the map.
function StepLine({ step, onPlace }: Pick<StepProps, 'step' | 'onPlace'>): ReactElement {
  const { subQuest, time, place } = step;
  const point = place === '' ? null : pointOnMap(subQuest.place);
  if (point === null || onPlace === null) {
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

// What a plan's steps take from whoever holds them: the room, which sends each change at once, or 파티 만들기, which
// keeps them until the 파티 is posted.
export interface StepsHolder {
  // True once the step was taken, which closes the sheet.
  save: (
    editing: NonNullable<Editing>,
    content: SubQuestContent,
    where: { words: string; picked: PickedPlace | null },
  ) => Promise<boolean>;
  remove: (subQuest: SubQuest) => void;
  // A grey line under the sheet's form, or null.
  note: string | null;
}

interface SheetProps {
  holder: StepsHolder;
  editing: Editing;
  onClose: () => void;
}

// 일정 추가 or 일정 수정 in the shared bottom sheet: the form, what saving does, and a quiet 일정 삭제 at its foot. A step
// is deleted at once, without a question, as before.
function StepSheet({ holder, editing, onClose }: SheetProps): ReactElement {
  // The map that 어디서 opens is pushed over the screen: the sheet gives way to it and keeps what was typed.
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
              onSave={async (content, where) => {
                const saved = await holder.save(editing, content, where);
                if (saved) {
                  onClose();
                }
                return saved;
              }}
            />
            {holder.note === null ? null : <Text style={styles.caption}>{holder.note}</Text>}
            {editing.kind === 'edit' ? (
              <TextRow
                onPress={() => {
                  onClose();
                  holder.remove(editing.subQuest);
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

function AddRow({ shown, onAdd }: { shown: boolean; onAdd: () => void }): ReactElement | null {
  return shown ? <TextRow onPress={onAdd}>+ 일정 추가</TextRow> : null;
}

interface PlanStepsProps {
  steps: readonly PlanStepView[];
  questTitle: string;
  // The number of the first row: 2 in 파티 만들기, whose time and place above are the first.
  firstNumber?: number;
  // False in 파티 만들기: nothing is there to visit yet, and a row's press edits it.
  placeLinks?: boolean;
  // False once the plan holds as many steps as it may: "+ 일정 추가" is left out.
  addable?: boolean;
  // Null when the User may not change the plan. A step that follows a Global Event takes no change.
  holder: StepsHolder | null;
}

// A plan's steps as numbered rows, each opening its sheet for whoever may change the plan, then "+ 일정 추가": the
// room's `일정` and 파티 만들기's 일정 below its time and place (P06 ticket 161).
export function PlanSteps({
  steps,
  questTitle,
  firstNumber = 1,
  placeLinks = true,
  addable = true,
  holder,
}: PlanStepsProps): ReactElement {
  const [editing, setEditing] = useState<Editing>(null);
  const placeOnMap = usePlaceOnMap();
  return (
    <>
      {steps.map((step, index) => (
        <Step
          key={step.subQuest.id}
          number={index + firstNumber}
          onEdit={
            holder !== null && !step.subQuest.attending
              ? () => {
                  setEditing({ kind: 'edit', subQuest: step.subQuest });
                }
              : null
          }
          onPlace={placeLinks ? placeOnMap.open : null}
          questTitle={questTitle}
          step={step}
        />
      ))}
      {placeOnMap.sheet}
      {holder === null ? null : (
        <>
          <AddRow
            onAdd={() => {
              setEditing({ kind: 'add', key: newIdempotencyKey() });
            }}
            shown={addable}
          />
          <StepSheet
            editing={editing}
            holder={holder}
            onClose={() => {
              setEditing(null);
            }}
          />
        </>
      )}
    </>
  );
}

const styles = StyleSheet.create({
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
