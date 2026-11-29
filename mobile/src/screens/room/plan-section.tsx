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
import { StyleSheet, View } from 'react-native';
import { newIdempotencyKey } from '@/api/idempotency-key';
import type { SubQuest } from '@/api/types';
import { space } from '@/design-system';
import { type PointOnMap, pointOnMap } from '@/features/places/point-on-map';
import type { PlanStepView, RoomView } from '@/features/quests/room-adapter';
import { usePlaceOnMap } from '../place-map/place-on-map-sheet';
import { HelpButton } from '../help-bubble';
import { PLAN_HELP } from './room-help';
import { PlanForm } from './plan-form';
import { SectionTitle } from './section-title';
import { AddButton, StepList, StepRow } from './step-row';
import type { RoomActions } from './use-room-actions';

interface PlanSectionProps {
  room: RoomView;
  actions: RoomActions;
}

// The form that is open: a new Sub Quest with the key kept for the retries of that one add, or the one edited.
type Editing = { kind: 'add'; key: string } | { kind: 'edit'; subQuest: SubQuest } | null;

interface StepProps {
  step: PlanStepView;
  editsPlan: boolean;
  onEdit: () => void;
  onCancel: () => void;
  // A place picked on the map opens it on a small map (P06 ticket 27).
  onPlace: (point: PointOnMap) => void;
}

// A step after its clock, orange for the step now or next and grey once behind (`plan-steps`).
function Step({ step, editsPlan, onEdit, onCancel, onPlace }: StepProps): ReactElement {
  const { subQuest, time, place, next, over } = step;
  return (
    <StepRow
      controls={editsPlan && !subQuest.attending ? { onEdit, onRemove: onCancel } : null}
      link={{ point: pointOnMap(subQuest.place), onOpen: onPlace }}
      next={next}
      over={over}
      place={place}
      time={time}
      title={subQuest.title}
    />
  );
}

interface StepsProps extends PlanSectionProps {
  onEdit: (subQuest: SubQuest) => void;
  onCancel: (subQuest: SubQuest) => void;
}

function Steps({ room, onEdit, onCancel }: StepsProps): ReactElement {
  const { plan, editsPlan } = room;
  const placeOnMap = usePlaceOnMap();
  return (
    <StepList empty={plan.length === 0}>
      {plan.map((step) => (
        <Step
          editsPlan={editsPlan}
          key={step.subQuest.id}
          onCancel={() => {
            onCancel(step.subQuest);
          }}
          onEdit={() => {
            onEdit(step.subQuest);
          }}
          onPlace={placeOnMap.open}
          step={step}
        />
      ))}
      {placeOnMap.sheet}
    </StepList>
  );
}

interface FormProps extends PlanSectionProps {
  editing: NonNullable<Editing>;
  onClose: () => void;
}

// The form for the Sub Quest added or edited. It closes once the main server took it.
function Form({ room, actions, editing, onClose }: FormProps): ReactElement {
  const questId = room.quest.id;
  return (
    <PlanForm
      editing={editing.kind === 'edit' ? editing.subQuest : null}
      key={editing.kind === 'edit' ? editing.subQuest.id : editing.key}
      onCancel={onClose}
      onSave={async (content) => {
        const saved =
          editing.kind === 'add'
            ? await actions.addSubQuest(questId, content, editing.key)
            : await actions.editSubQuest(questId, editing.subQuest.id, content);
        if (saved) {
          onClose();
        }
        return saved;
      }}
    />
  );
}

// The room's `일정`: the Sub Quests, each after a clock, the Leader's controls and the inline form. A step is deleted at
// once, without a question and without an undo, as `PartyDetail` draws it.
export function PlanSection({ room, actions }: PlanSectionProps): ReactElement {
  const { quest, editsPlan } = room;
  const [editing, setEditing] = useState<Editing>(null);
  return (
    <View accessibilityLabel="일정" style={styles.section}>
      <SectionTitle
        after={<HelpButton help={PLAN_HELP} size={18} />}
        end={
          editsPlan ? (
            <AddButton
              onPress={() => {
                setEditing({ kind: 'add', key: newIdempotencyKey() });
              }}
            />
          ) : null
        }
        icon="clock"
      >
        일정
      </SectionTitle>
      <Steps
        actions={actions}
        onCancel={(subQuest) => void actions.cancelSubQuest(quest.id, subQuest)}
        onEdit={(subQuest) => {
          setEditing({ kind: 'edit', subQuest });
        }}
        room={room}
      />
      {editsPlan && editing !== null ? (
        <Form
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
  section: { gap: space[3] },
});
