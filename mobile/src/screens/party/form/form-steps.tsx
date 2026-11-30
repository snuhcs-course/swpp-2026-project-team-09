/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { now } from '@/clock';
import { space } from '@/design-system';
import { formPlanOf, formStepOf, withoutStep, withStep } from '@/features/party/form-steps';
import type { FormStep } from '@/features/party/making';
import { PlanSteps, type StepsHolder } from '../../room/plan-steps';

interface FormStepsProps {
  steps: FormStep[];
  title: string;
  onChange: (steps: FormStep[]) => void;
}

// 파티 만들기's 일정 below its time and place, the first: the room's numbered rows from 2, "+ 일정 추가" and its sheet,
// kept in the form until the 파티 is posted with them (P06 ticket 156).
export function FormSteps({ steps, title, onChange }: FormStepsProps): ReactElement {
  const holder: StepsHolder = {
    save: (editing, content, where) => {
      const id = editing.kind === 'edit' ? editing.subQuest.id : `step-${editing.key}`;
      onChange(withStep(steps, formStepOf(id, content, where)));
      return Promise.resolve(true);
    },
    remove: (subQuest) => {
      onChange(withoutStep(steps, subQuest.id));
    },
    note: null,
  };
  return (
    <View style={styles.steps} testID="form-steps">
      <PlanSteps firstNumber={2} holder={holder} questTitle={title} steps={formPlanOf(steps, now())} />
    </View>
  );
}

const styles = StyleSheet.create({
  steps: { gap: space[1], marginTop: space[2] },
});
