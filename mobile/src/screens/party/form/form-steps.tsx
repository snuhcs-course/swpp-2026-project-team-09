/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useState } from 'react';
import { View } from 'react-native';
import { newIdempotencyKey } from '@/api/idempotency-key';
import type { SubQuest } from '@/api/types';
import { now } from '@/clock';
import { canAddStep, formStepOf, withoutStep, withStep } from '@/features/party/form-steps';
import type { FormStep, PartyForm } from '@/features/party/making';
import { sameSentPlace, usePlaceToSend } from '@/features/places/typed-place';
import { rangeWithEnd } from '@/features/party/time-range';
import { planDays } from '@/features/quests/plan-days';
import { usePlaceOnMap } from '../../place-map/place-on-map-sheet';
import { pickedOf, timeOf } from '../../room/plan-form';
import { DayLine, StepRow } from '../../room/plan-step-row';
import { SectionTitle } from '../../room/section-title';
import { TextRow } from '../../room/text-row';
import { MarkLine } from './mark';
import { eventWhere } from './proposal-start';
import { DateTimeSheet } from '../../date-time-sheet';
import { dayOf, EVENT, FIRST, FIRST_HINT, firstTitleOf, type FormWhere, formRows, linked, meets } from './form-rows';
import { type StepFields, StepSheet } from './step-sheet';

// A title over a part of the form, 파티 설정, as the room and the `일정` draw theirs (P06 ticket 180).
export function FormSectionTitle({ children }: { children: string }): ReactElement {
  return <SectionTitle>{children}</SectionTitle>;
}

// The step's sheet that is open: the form's own first, a new one with the key of its id, or one held. The event's
// step opens the time sheet alone (P06 ticket 214).
type Opened =
  { kind: 'first' } | { kind: 'add'; key: string } | { kind: 'edit'; step: FormStep } | { kind: 'event' } | null;

interface FormStepsProps {
  // A new Quest's: its first 일정 is the form's own time and place. An edit's are all held in `form.steps`.
  first: boolean;
  form: PartyForm;
  where: FormWhere;
  // 날짜 without a time, marked once the button was pressed (the owner, 2026-12-02), and where the page scrolls to it.
  marked: boolean;
  frameRef: (node: View | null) => void;
  // Applied to the form as it is when a change lands, which may come after another 일정 was added.
  onChange: (update: (held: PartyForm) => Partial<PartyForm>) => void;
}

// `모이기 빼기`, while the form makes one: the Quest then meets at the event's time and place.
function removeMeetingOf(form: PartyForm, where: FormWhere, onChange: FormStepsProps['onChange']): (() => void) | null {
  const event = form.event;
  if (event === null || !meets(form, where)) {
    return null;
  }
  return () => {
    onChange(() => ({ ...rangeWithEnd(event.startsAt, event.endsAt), firstTitle: undefined }));
    const at = eventWhere(event);
    where.setWords(at.words);
    where.setPicked(at.picked);
  };
}

// A step's sheet opens on its 내용, 언제 and 어디서.
function fieldsOf(step: SubQuest): StepFields {
  return { title: step.title, time: timeOf(step), words: step.place?.label ?? '', picked: pickedOf(step) };
}

function startOf(opened: Opened, form: PartyForm, where: FormWhere): StepFields | null {
  if (opened === null || opened.kind === 'event') {
    return null;
  }
  if (opened.kind === 'add') {
    return { title: '', time: null, words: '', picked: null };
  }
  if (opened.kind === 'edit') {
    return fieldsOf(opened.step.shown);
  }
  const { startsAt, endsAt } = form;
  return {
    title: firstTitleOf(form, where),
    time: startsAt === null ? null : rangeWithEnd(startsAt, endsAt),
    words: where.words,
    picked: where.picked,
  };
}

// What the sheet's 수정 or 추가 does to the step held: its words, its time, and its place named, the time and place it
// was opened with kept as they were stored, so that a step opened and closed changes nothing.
function useSaveStep(onChange: FormStepsProps['onChange']): (opened: Opened, fields: StepFields) => void {
  const placeToSend = usePlaceToSend();
  return (opened, { title, time, words, picked }) => {
    if (opened === null || opened.kind === 'first' || opened.kind === 'event') {
      return;
    }
    const was = opened.kind === 'edit' ? opened.step : null;
    const start = was === null ? null : fieldsOf(was.shown);
    const id = was === null ? `step-${opened.kind === 'add' ? opened.key : ''}` : was.shown.id;
    const keptTime = was !== null && start !== null && JSON.stringify(time) === JSON.stringify(start.time);
    const keptPlace = was !== null && start !== null && sameSentPlace(start, { words, picked });
    void placeToSend(words, picked).then((place) => {
      const content = {
        title,
        startsAt: keptTime ? was.content.startsAt : (time?.startsAt ?? null),
        endsAt: keptTime ? was.content.endsAt : (time?.endsAt ?? null),
        ...(keptPlace
          ? was.content.place === undefined
            ? {}
            : { place: was.content.place }
          : place === undefined
            ? {}
            : { place }),
      };
      const step = formStepOf(id, content, { words, picked });
      onChange((held) => ({ steps: withStep(held.steps, step), day: dayOf(held, content.startsAt) }));
    });
  };
}

// What 삭제 does in the sheet open, or null where the step stays: the first of a new Quest goes only as `모이기`; an
// edit keeps its last step while it has no event, as a Quest is never without one (LAST_SUB_QUEST).
function removalOf(opened: Opened, props: FormStepsProps): (() => void) | null {
  const { form, where, onChange, first } = props;
  if (opened === null || opened.kind === 'add' || opened.kind === 'event') {
    return null;
  }
  if (opened.kind === 'first') {
    return removeMeetingOf(form, where, onChange);
  }
  if (!first && form.event === null && form.steps.length <= 1) {
    return null;
  }
  const { id } = opened.step.shown;
  return () => {
    onChange((held) => ({ steps: withoutStep(held.steps, id) }));
  };
}

interface FormPlanProps {
  form: PartyForm;
  where: FormWhere;
  first: boolean;
  firstUnset: boolean;
  onOpen: (opened: Opened) => void;
}

// What a row's press opens: the first's sheet, the event's time sheet, or a held step's sheet.
function pressesOf(form: PartyForm, onOpen: (opened: Opened) => void): (step: SubQuest) => (() => void) | null {
  return (step) => {
    if (step.id === FIRST || step.id === EVENT) {
      const kind = step.id === FIRST ? 'first' : 'event';
      return () => {
        onOpen({ kind });
      };
    }
    const held = form.steps.find(({ shown }) => shown.id === step.id);
    return held === undefined
      ? null
      : () => {
          onOpen({ kind: 'edit', step: held });
        };
  };
}

// The rows and "+ 일정 추가": each row opens its sheet, the event's its time sheet; a place with a position opens on
// the small map.
function FormPlan({ form, where, first, firstUnset, onOpen }: FormPlanProps): ReactElement {
  const placeOnMap = usePlaceOnMap();
  const days = planDays(
    formRows(form, where, first).map((row) => linked(row)),
    now(),
  );
  const pressOf = pressesOf(form, onOpen);
  return (
    <View accessibilityLabel="일정" testID="plan-steps">
      <SectionTitle>일정</SectionTitle>
      {days.rows.map((row) =>
        row.kind === 'day' ? (
          <DayLine key={`day-${row.words}`} words={row.words} />
        ) : (
          <StepRow
            editsTime={row.step.subQuest.id === EVENT}
            hint={row.step.subQuest.id === FIRST && firstUnset ? FIRST_HINT : undefined}
            key={row.step.subQuest.id}
            number={row.number}
            onPlace={placeOnMap.open}
            onPress={pressOf(row.step.subQuest)}
            questTitle={form.title}
            step={row.step}
          />
        ),
      )}
      {canAddStep(form.steps) ? (
        <TextRow
          onPress={() => {
            onOpen({ kind: 'add', key: newIdempotencyKey() });
          }}
        >
          + 일정 추가
        </TextRow>
      ) : null}
      {placeOnMap.sheet}
    </View>
  );
}

// What the sheet's 추가 or 수정 does: the first sets the form's own title, time and place; another is held as a step.
function useSave(props: FormStepsProps, opened: Opened): (fields: StepFields) => void {
  const { onChange, where } = props;
  const saveStep = useSaveStep(onChange);
  return (fields) => {
    if (opened?.kind !== 'first') {
      saveStep(opened, fields);
      return;
    }
    onChange((held) => ({
      firstTitle: fields.title,
      ...(fields.time === null ? {} : { ...fields.time, day: dayOf(held, fields.time.startsAt) }),
    }));
    where.setWords(fields.words);
    where.setPicked(fields.picked);
  };
}

// The form's `일정`, the same in a new Quest and an edit (P06 ticket 199): the title without the day, which 날짜 above
// says; the numbered rows in time order; then "+ 일정 추가". A new Quest's first row is its own time and place,
// "시간과 장소를 정해 주세요" until they are set. A step's time chosen before 날짜 gives the day.
export function FormSteps(props: FormStepsProps): ReactElement {
  const { form, where, marked, frameRef, first } = props;
  const [opened, setOpened] = useState<Opened>(null);
  const save = useSave(props, opened);
  const firstUnset = form.startsAt === null && where.words.trim() === '' && form.firstTitle === undefined;
  return (
    <View ref={frameRef} testID="form-steps">
      <FormPlan first={first} firstUnset={firstUnset} form={form} onOpen={setOpened} where={where} />
      <StepSheet
        adding={opened?.kind === 'add' || (opened?.kind === 'first' && firstUnset)}
        dayAt={form.day}
        onClose={() => {
          setOpened(null);
        }}
        onRemove={removalOf(opened, props)}
        onSave={save}
        start={startOf(opened, form, where)}
      />
      <DateTimeSheet
        dayAt={form.event?.startsAt ?? null}
        onClose={() => {
          setOpened(null);
        }}
        onPick={(eventTime) => {
          props.onChange(() => ({ eventTime }));
        }}
        open={opened?.kind === 'event'}
        value={form.eventTime}
      />
      {marked ? <MarkLine missing="time" /> : null}
    </View>
  );
}
