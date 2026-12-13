/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { newIdempotencyKey } from '@/api/idempotency-key';
import type { SubQuestContent } from '@/api/room-types';
import type { SubQuest } from '@/api/types';
import { now } from '@/clock';
import { BottomSheet, color, font, SheetScroll, SheetTitle, space } from '@/design-system';
import { useEventView } from '@/features/events/use-events';
import type { PickedPlace } from '@/features/places/picked-place';
import { planDays, questDayWords } from '@/features/quests/plan-days';
import type { PlanStepView } from '@/features/quests/room-adapter';
import { EventDetailSheet } from '../events/event-detail-sheet';
import { usePlaceOnMap } from '../place-map/place-on-map-sheet';
import { DayLine, StepRow } from './plan-step-row';
import { PlanForm } from './plan-form';
import { SectionTitle } from './section-title';
import { TextRow } from './text-row';

// The sheet that is open: a new step with the key kept for the retries of that one add, or the one edited.
export type Editing = { kind: 'add'; key: string } | { kind: 'edit'; subQuest: SubQuest } | null;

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
  // The Quest's day, which a step's time stays on; null lets the time sheet choose it.
  dayAt: string | null;
  onClose: () => void;
}

// 일정 추가 or 일정 수정 in the shared bottom sheet: the form, what saving does, and a quiet 일정 삭제 at its foot. A step
// is deleted at once, without a question, as before.
function StepSheet({ holder, editing, dayAt, onClose }: SheetProps): ReactElement {
  const name = editing?.kind === 'edit' ? '일정 수정' : '일정 추가';
  return (
    <BottomSheet
      head={<SheetTitle>{name}</SheetTitle>}
      label={name}
      onClose={onClose}
      open={editing !== null}
      testID="step-sheet"
    >
      {editing === null ? null : (
        <SheetScroll keyboardShouldPersistTaps="handled" style={styles.scroll}>
          <View style={styles.sheet}>
            <PlanForm
              dayAt={dayAt}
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

// The step a Quest's Global Event gives opens the 행사 tab's detail sheet, while the tab's list holds the event.
function useEventPress(event: { id: string } | null): { open: (() => void) | null; sheet: ReactElement } {
  const view = useEventView(event?.id ?? '');
  const [shown, setShown] = useState(false);
  return {
    open:
      event === null || view === null
        ? null
        : () => {
            setShown(true);
          },
    sheet: (
      <EventDetailSheet
        event={shown ? view : null}
        onClose={() => {
          setShown(false);
        }}
      />
    ),
  };
}

// A step the holder opens in its own way: 파티 만들기's first, its time and place, with the hint while they are unset.
export interface OwnStep {
  id: string;
  hint: string | null;
  onPress: () => void;
}

interface PlanStepsProps {
  steps: readonly PlanStepView[];
  questTitle: string;
  // False in 파티 만들기: nothing is there to visit yet, and a row's press edits it.
  placeLinks?: boolean;
  // False once the plan holds as many steps as it may: "+ 일정 추가" is left out.
  addable?: boolean;
  // Null when the User may not change the plan. A step that follows a Global Event takes no change.
  holder: StepsHolder | null;
  // The Quest's day when the holder keeps one of its own, as 파티 만들기's 날짜 does; else the first timed step's.
  dayAt?: string | null;
  // The Global Event whose step opens its detail; null in 파티 만들기, where the step takes no press.
  event?: { id: string } | null;
  ownStep?: OwnStep;
  // The grey words under the title while there is no step, as the room's "일정 없음".
  empty?: string;
}

// What a row's press opens: the holder's own step, the event's detail, or the step's sheet for whoever may change it.
function pressOfStep(
  step: PlanStepView,
  {
    ownStep,
    event,
    edit,
  }: { ownStep?: OwnStep; event: (() => void) | null; edit: ((editing: Editing) => void) | null },
): (() => void) | null {
  if (ownStep?.id === step.subQuest.id) {
    return ownStep.onPress;
  }
  if (step.subQuest.attending) {
    return event;
  }
  return edit === null
    ? null
    : () => {
        edit({ kind: 'edit', subQuest: step.subQuest });
      };
}

// The adding and the sheet of whoever may change the plan.
function Changing({
  holder,
  addable,
  dayAt,
  editing,
  setEditing,
}: {
  holder: StepsHolder;
  addable: boolean;
  dayAt: string | null;
  editing: Editing;
  setEditing: (editing: Editing) => void;
}): ReactElement {
  return (
    <>
      <AddRow
        onAdd={() => {
          setEditing({ kind: 'add', key: newIdempotencyKey() });
        }}
        shown={addable}
      />
      <StepSheet
        dayAt={dayAt}
        editing={editing}
        holder={holder}
        onClose={() => {
          setEditing(null);
        }}
      />
    </>
  );
}

// A Quest's `일정`, one part for every screen (P06 ticket 180): the title with the Quest's day, the numbered rows with
// their clocks, each opening its sheet for whoever may change the plan, then "+ 일정 추가".
export function PlanSteps(props: PlanStepsProps): ReactElement {
  const { steps, questTitle, placeLinks = true, addable = true, holder, dayAt, event = null, ownStep, empty } = props;
  const [editing, setEditing] = useState<Editing>(null);
  const placeOnMap = usePlaceOnMap();
  const eventPress = useEventPress(event);
  const days = planDays(steps, now());
  const shownDay = dayAt === undefined || dayAt === null ? days.day : questDayWords(dayAt, now());
  const pressOf = (step: PlanStepView): (() => void) | null =>
    pressOfStep(step, { ownStep, event: eventPress.open, edit: holder === null ? null : setEditing });
  return (
    <View accessibilityLabel="일정" style={styles.section} testID="plan-steps">
      <SectionTitle end={shownDay === null ? null : <Text style={styles.dayWords}>{shownDay}</Text>}>일정</SectionTitle>
      {steps.length === 0 && empty !== undefined ? <Text style={styles.empty}>{empty}</Text> : null}
      {days.rows.map((row) =>
        row.kind === 'day' ? (
          <DayLine key={`day-${row.words}`} words={row.words} />
        ) : (
          <StepRow
            hint={ownStep?.id === row.step.subQuest.id && ownStep.hint !== null ? ownStep.hint : undefined}
            key={row.step.subQuest.id}
            number={row.number}
            onPlace={placeLinks ? placeOnMap.open : null}
            onPress={pressOf(row.step)}
            questTitle={questTitle}
            step={row.step}
          />
        ),
      )}
      {placeOnMap.sheet}
      {eventPress.sheet}
      {holder === null ? null : (
        <Changing
          addable={addable}
          dayAt={dayAt === undefined ? days.dayAt : dayAt}
          editing={editing}
          holder={holder}
          setEditing={setEditing}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: space[1] },
  empty: { paddingVertical: space[2], fontFamily: font.medium, fontSize: 14, lineHeight: 20, color: color.inkSubtle },
  dayWords: { fontFamily: font.medium, fontSize: 13, lineHeight: 18, color: color.inkMuted },
  caption: { fontFamily: font.regular, fontSize: 12, lineHeight: 16, color: color.inkFaint },
  sheet: { gap: space[2], paddingHorizontal: space[5] },
  scroll: { flexShrink: 1 },
});
