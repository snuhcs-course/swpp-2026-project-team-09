/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { newIdempotencyKey } from '@/api/idempotency-key';
import { now } from '@/clock';
import { space } from '@/design-system';
import type { FormEvent, FormStep } from '@/features/party/making';
import { stepTimeOf } from '@/features/quests/room-adapter';
import { type EditedStep, PlanForm } from '../../room/plan-form';
import { SectionTitle } from '../../room/section-title';
import { AddButton, StepList, StepRow } from '../../room/step-row';
import { PlanBox } from './plan-box';
import type { FormState } from './use-form-state';

// A new 파티's 일정 (P06 ticket 83): the steps in the order entered, in the room's look and with its inline form, after
// the event's own row, which stays as it is.

// The form that is open: a new step by its key, or the one edited.
type Editing = { kind: 'add'; key: string } | { kind: 'edit'; step: FormStep } | null;

// A step as the inline form opens it: the place's words, with its position when it was picked on the map.
function editedOf({ content, words, picked }: FormStep): EditedStep {
  const place =
    words === ''
      ? null
      : {
          placeId: picked?.placeId ?? null,
          label: words,
          latitude: picked?.position.latitude ?? null,
          longitude: picked?.position.longitude ?? null,
        };
  return { title: content.title, startsAt: content.startsAt, place };
}

function EventStep({ event }: { event: FormEvent }): ReactElement {
  return <StepRow place={event.place ?? ''} time={stepTimeOf(event, now())} title={event.title} />;
}

interface FormPlanProps {
  event: FormEvent | null;
  steps: FormStep[];
  onSteps: (steps: FormStep[]) => void;
}

function Steps({ event, steps, onSteps, onEdit }: FormPlanProps & { onEdit: (step: FormStep) => void }): ReactElement {
  return (
    <StepList empty={event === null && steps.length === 0}>
      {event === null ? null : <EventStep event={event} />}
      {steps.map((step) => (
        <StepRow
          controls={{
            onEdit: () => {
              onEdit(step);
            },
            onRemove: () => {
              onSteps(steps.filter(({ key }) => key !== step.key));
            },
          }}
          key={step.key}
          place={step.words}
          time={stepTimeOf({ startsAt: step.content.startsAt, endsAt: null }, now())}
          title={step.content.title}
        />
      ))}
    </StepList>
  );
}

export function FormPlan({ event, steps, onSteps }: FormPlanProps): ReactElement {
  const [editing, setEditing] = useState<Editing>(null);
  const close = (): void => {
    setEditing(null);
  };
  return (
    <View accessibilityLabel="일정" style={styles.section}>
      <SectionTitle
        end={
          <AddButton
            onPress={() => {
              setEditing({ kind: 'add', key: newIdempotencyKey() });
            }}
          />
        }
        icon="clock"
      >
        일정
      </SectionTitle>
      <Steps
        event={event}
        onEdit={(step) => {
          setEditing({ kind: 'edit', step });
        }}
        onSteps={onSteps}
        steps={steps}
      />
      {editing === null ? null : (
        <PlanForm
          editing={editing.kind === 'edit' ? editedOf(editing.step) : null}
          key={editing.kind === 'edit' ? editing.step.key : editing.key}
          onCancel={close}
          onSave={(content, shown) => {
            const key = editing.kind === 'edit' ? editing.step.key : editing.key;
            const step = { key, content, ...shown };
            onSteps(editing.kind === 'edit' ? steps.map((held) => (held.key === key ? step : held)) : [...steps, step]);
            close();
            return Promise.resolve(true);
          }}
        />
      )}
    </View>
  );
}

// The box of an edit's time, place and event, or a new one's event and its 일정.
export function PlanParts({ state, onChooseEvent }: { state: FormState; onChooseEvent: () => void }): ReactElement {
  const { form, change } = state;
  const event = { event: form.event, locked: state.eventLocked, onChoose: onChooseEvent };
  if (!state.editing) {
    return (
      <>
        <PlanBox event={event} plan={null} />
        <FormPlan
          event={form.event}
          onSteps={(steps) => {
            change({ steps });
          }}
          steps={form.steps}
        />
      </>
    );
  }
  const place = { words: state.words, picked: state.picked, onWords: state.setWords, onPicked: state.setPicked };
  const onTime = (startsAt: string): void => {
    change({ startsAt });
  };
  return <PlanBox event={event} plan={{ startsAt: form.startsAt, onTime, place }} />;
}

const styles = StyleSheet.create({
  section: { gap: space[3] },
});
