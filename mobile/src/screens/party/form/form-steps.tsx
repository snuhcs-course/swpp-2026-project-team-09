/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { now } from '@/clock';
import { Text } from '@/design-system/scaled-text';
import { color, font, space } from '@/design-system';
import { canAddStep, formPlanOf, formStepOf, withoutStep, withStep } from '@/features/party/form-steps';
import type { FormStep } from '@/features/party/making';
import { PlanSteps, type StepsHolder } from '../../room/plan-steps';

// A grey title over a part of the form: 일정, 파티 설정.
export function FormSectionTitle({ children }: { children: string }): ReactElement {
  return <Text style={styles.title}>{children}</Text>;
}

interface FormStepsProps {
  // The box of the time, the place and the event: the first 일정.
  children: ReactNode;
  // An edit changes its 일정 in the room, so it shows the box alone.
  editing: boolean;
  steps: FormStep[];
  title: string;
  // Applied to the list as it is when a save lands, which may come after another 일정 was added.
  onChange: (update: (steps: FormStep[]) => FormStep[]) => void;
}

// 파티 만들기's `일정`: the box of the time and place, the first, then the room's numbered rows from 2, "+ 일정 추가"
// and its sheet, kept in the form until the 파티 is posted with them (P06 ticket 161).
export function FormSteps({ children, editing, steps, title, onChange }: FormStepsProps): ReactElement {
  if (editing) {
    return <>{children}</>;
  }
  const holder: StepsHolder = {
    save: (sheet, content, where) => {
      const id = sheet.kind === 'edit' ? sheet.subQuest.id : `step-${sheet.key}`;
      const step = formStepOf(id, content, where);
      onChange((held) => withStep(held, step));
      return Promise.resolve(true);
    },
    remove: (subQuest) => {
      onChange((held) => withoutStep(held, subQuest.id));
    },
    note: null,
  };
  return (
    <View testID="form-steps">
      <FormSectionTitle>일정</FormSectionTitle>
      {children}
      <View style={styles.steps}>
        <PlanSteps
          addable={canAddStep(steps)}
          firstNumber={2}
          holder={holder}
          placeLinks={false}
          questTitle={title}
          steps={formPlanOf(steps, now())}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  steps: { gap: space[1], marginTop: space[2] },
  title: { marginBottom: space[1], fontFamily: font.bold, fontSize: 13, lineHeight: 18, color: color.inkMuted },
});
