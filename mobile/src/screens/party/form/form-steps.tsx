/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { SubQuest } from '@/api/types';
import { now } from '@/clock';
import {
  BottomSheet,
  Button,
  FloorButtons,
  FooterFloor,
  SheetScroll,
  SheetTitle,
  space,
  useMoreBelow,
} from '@/design-system';
import { canAddStep, formPlanOf, formStepOf, shownPlace, withoutStep, withStep } from '@/features/party/form-steps';
import { type FormEvent, MEETING_TITLE, meetingOf, type PartyForm } from '@/features/party/making';
import type { PickedPlace } from '@/features/places/picked-place';
import { sameSentPlace } from '@/features/places/typed-place';
import { rangeWithEnd, type TimeRange } from '@/features/party/time-range';
import { inPlanOrder } from '@/features/quests/plan-steps';
import type { PlanStepView } from '@/features/quests/room-adapter';
import { PlaceField, StepTitleField, titled, WhenField } from '../../room/plan-form';
import { PlanSteps, type StepsHolder } from '../../room/plan-steps';
import { SectionTitle } from '../../room/section-title';
import { MarkLine } from './mark';
import { eventWhere } from './proposal-start';

// A title over a part of the form, 파티 설정, as the room and the `일정` draw theirs (P06 ticket 180).
export function FormSectionTitle({ children }: { children: string }): ReactElement {
  return <SectionTitle>{children}</SectionTitle>;
}

// The first step's id in the form, its time and place being the form's own.
const FIRST = 'first';
const EVENT = 'event';
export const FIRST_HINT = '시간과 장소를 정해 주세요';

export interface FormWhere {
  words: string;
  picked: PickedPlace | null;
  setWords: (words: string) => void;
  setPicked: (place: PickedPlace | null) => void;
}

interface FirstSheetProps {
  open: boolean;
  unset: boolean;
  // `모이기` before the event, which the sheet may take away: the Quest then meets at the event.
  onRemove: (() => void) | null;
  form: PartyForm;
  where: FormWhere;
  onTime: (range: TimeRange) => void;
  // The first 일정's title, which it needs (P06 ticket 197).
  onTitle: (title: string) => void;
  onClose: () => void;
}

// The first step's sheet: its time on the Quest's day and its place, as a step's sheet asks them, without a name, the
// Quest's title being it.
function FirstSheet(props: FirstSheetProps): ReactElement {
  const { open, unset, onClose } = props;
  const name = unset ? '일정 추가' : '일정 수정';
  return (
    <BottomSheet head={<SheetTitle>{name}</SheetTitle>} label={name} onClose={onClose} open={open} testID="first-sheet">
      {open ? <FirstFields {...props} /> : null}
    </BottomSheet>
  );
}

function RemoveMeeting({ onRemove, onClose }: { onRemove: () => void; onClose: () => void }): ReactElement {
  return (
    <Button
      full
      onPress={() => {
        onRemove();
        onClose();
      }}
      size="lg"
      variant="danger"
    >
      모이기 빼기
    </Button>
  );
}

function FirstFields(props: FirstSheetProps): ReactElement {
  const { form, where, unset, onTime, onTitle, onClose, onRemove } = props;
  const [title, setTitle] = useState(() => firstTitleOf(form, where));
  const [marked, setMarked] = useState(false);
  const [time, setTime] = useState<TimeRange | null>(() =>
    form.startsAt === null ? null : rangeWithEnd(form.startsAt, form.endsAt),
  );
  const [words, setWords] = useState(where.words);
  const [picked, setPicked] = useState(where.picked);
  const floor = useMoreBelow();
  return (
    <>
      <SheetScroll {...floor.scrollProps} keyboardShouldPersistTaps="handled" style={styles.scroll}>
        <View style={styles.sheet}>
          <StepTitleField marked={marked} onChange={setTitle} value={title} />
          <WhenField dayAt={form.day} onPick={setTime} time={time} />
          <PlaceField
            onSet={(set, place) => {
              setWords(set);
              setPicked(place);
            }}
            picked={picked}
            words={words}
          />
        </View>
      </SheetScroll>
      <FooterFloor more={floor.more}>
        <FloorButtons
          main={{
            label: unset ? '추가' : '수정',
            onPress: () => {
              if (!titled(title, setMarked)) {
                return;
              }
              onTitle(title.trim());
              if (time !== null) {
                onTime(time);
              }
              where.setWords(words);
              where.setPicked(picked);
              onClose();
            },
          }}
          other={{ label: '취소', onPress: onClose }}
        />
        {onRemove === null ? null : <RemoveMeeting onClose={onClose} onRemove={onRemove} />}
      </FooterFloor>
    </>
  );
}

// The step of the chosen event: its own time and place, which the Quest follows.
// The event's own time, as the room and the 모집글 read it: no end is made up for an event without one (the user's
// phone, 2026-12-02).
function eventStep(event: FormEvent): SubQuest {
  return {
    id: EVENT,
    attending: true,
    title: event.title,
    startsAt: event.startsAt,
    endsAt: event.endsAt,
    place:
      event.place === null
        ? null
        : { placeId: null, label: event.place, latitude: event.latitude, longitude: event.longitude },
    completion: 'by_time',
    cancelled: false,
    ended: false,
  };
}

// The first step without an event: the form's own time and place, under the Quest's title.
function firstStep(form: PartyForm, where: FormWhere): SubQuest {
  return {
    id: FIRST,
    attending: false,
    title: form.firstTitle ?? form.title,
    startsAt: form.startsAt,
    endsAt: form.endsAt,
    place: shownPlace(where.words.trim(), where.picked),
    completion: 'by_time',
    cancelled: false,
    ended: false,
  };
}

// The day a step's time gives the form while 날짜 is not set.
function dayOf(held: PartyForm, startsAt: string | null): string | null {
  return held.day ?? startsAt;
}

export const MEETING = MEETING_TITLE;

// The first 일정's title: its own, else `모이기` before an event or the Quest's title (P06 ticket 197).
function firstTitleOf(form: PartyForm, where: FormWhere): string {
  return form.firstTitle ?? (meets(form, where) ? MEETING : form.title);
}

// Whether the form makes `모이기` before its event (`meetingOf`): its time moved from the event's, or a place of its own
// (the review of PR 987: a step the form makes is a row of its 일정).
function meets(form: PartyForm, where: FormWhere): boolean {
  return form.event !== null && meetingOf(form, !sameSentPlace(where, eventWhere(form.event))) !== null;
}

// The rows, in time order: the first, or with an event `모이기` when the form makes one and the event's step, then the
// 일정 added.
function formRows(form: PartyForm, where: FormWhere): PlanStepView[] {
  const meeting = { ...firstStep(form, where), title: form.firstTitle ?? MEETING };
  const leads = form.event === null ? [firstStep(form, where)] : [eventStep(form.event)];
  const ordered = inPlanOrder([
    ...(meets(form, where) ? [meeting] : []),
    ...leads,
    ...form.steps.map(({ shown }) => shown),
  ]);
  return formPlanOf(
    ordered.map((step) => ({
      content: { title: step.title, startsAt: step.startsAt, endsAt: step.endsAt },
      shown: step,
    })),
    now(),
  );
}

// The 일정 added stay in the form until the Quest is made with them.
function formHolder(onChange: FormStepsProps['onChange']): StepsHolder {
  return {
    save: (sheet, content, at) => {
      const id = sheet.kind === 'edit' ? sheet.subQuest.id : `step-${sheet.key}`;
      const step = formStepOf(id, content, at);
      onChange((held) => ({ steps: withStep(held.steps, step), day: dayOf(held, content.startsAt) }));
      return Promise.resolve(true);
    },
    remove: (subQuest) => {
      onChange((held) => ({ steps: withoutStep(held.steps, subQuest.id) }));
    },
    note: null,
  };
}

interface FormStepsProps {
  form: PartyForm;
  where: FormWhere;
  // 날짜 without a time, marked once the button was pressed (the owner, 2026-12-02), and where the page scrolls to it.
  marked: boolean;
  frameRef: (node: View | null) => void;
  // Applied to the form as it is when a save lands, which may come after another 일정 was added.
  onChange: (update: (held: PartyForm) => Partial<PartyForm>) => void;
}

// 퀘스트 만들기's `일정` (P06 ticket 180), the room's list: the event's step when one is chosen, else the first step with
// the form's time and place, "시간과 장소를 정해 주세요" until they are set; then the 일정 added, kept in the form until
// the Quest is made with them, in time order on the Quest's day. A step's time chosen before 날짜 gives the day.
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

export function FormSteps({ form, where, onChange, marked, frameRef }: FormStepsProps): ReactElement {
  const [first, setFirst] = useState(false);
  const firstUnset = form.startsAt === null && where.words.trim() === '' && form.firstTitle === undefined;
  return (
    <View ref={frameRef} testID="form-steps">
      <PlanSteps
        addable={canAddStep(form.steps)}
        dayAt={form.day}
        holder={formHolder(onChange)}
        ownStep={{
          id: FIRST,
          hint: firstUnset ? FIRST_HINT : null,
          onPress: () => {
            setFirst(true);
          },
        }}
        placeLinks={false}
        questTitle={form.title}
        steps={formRows(form, where)}
      />
      <FirstSheet
        form={form}
        onClose={() => {
          setFirst(false);
        }}
        onRemove={removeMeetingOf(form, where, onChange)}
        onTime={(range) => {
          onChange((held) => ({ ...range, day: dayOf(held, range.startsAt) }));
        }}
        onTitle={(title) => {
          onChange(() => ({ firstTitle: title }));
        }}
        open={first}
        unset={firstUnset}
        where={where}
      />
      {marked ? <MarkLine missing="time" /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: { gap: 14, paddingHorizontal: space[5] },
  scroll: { flexShrink: 1 },
});
