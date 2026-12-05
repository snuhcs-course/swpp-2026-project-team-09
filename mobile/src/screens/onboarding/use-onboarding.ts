/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by Jaehyun0320
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useRef, useState } from 'react';
import { apiClient } from '@/api/client';
import { myUserId, signOut } from '@/auth/sign-in';
import { useToast } from '@/design-system';
import { useSession } from '@/session/session';
import { startFirstRun } from '@/storage/first-run';
import { offerTour } from '@/storage/tour';
import { noteOnboardingStep } from '@/telemetry';
import { answersOf, type Form } from './form';

const NOT_SAVED = '저장하지 못했어요. 다시 시도해 주세요';

// What the two buttons at the foot do. One at a time: while one is at work, neither takes a press.
export function useOnboarding(): { working: boolean; save: (form: Form) => void; out: () => void } {
  const { finishOnboarding, leave } = useSession();
  const showToast = useToast();
  const [working, setWorking] = useState(false);
  // The state reaches the buttons with the next drawing; a second press before it is stopped here.
  const busy = useRef(false);
  const begin = (): boolean => {
    if (busy.current) {
      return false;
    }
    busy.current = true;
    setWorking(true);
    return true;
  };
  const save = (form: Form): void => {
    if (!begin()) {
      return;
    }
    apiClient.completeOnboarding(answersOf(form)).then(
      async () => {
        // The set-up's first two steps left (P08 ticket 18): the form finished, and its interests skipped when none
        // was chosen.
        noteOnboardingStep('onboarding_form', false);
        noteOnboardingStep('interests', form.interests.length === 0);
        // The Tour's start sheet, and after it the first run's cards, are shown only to a User who finished Onboarding
        // on this phone.
        await startFirstRun().catch(() => null);
        await offerTour(myUserId()).catch(() => null);
        finishOnboarding();
      },
      () => {
        // The form stays as it is, for the User to try again.
        showToast(NOT_SAVED, { icon: 'failure' });
        busy.current = false;
        setWorking(false);
      },
    );
  };
  const out = (): void => {
    if (!begin()) {
      return;
    }
    // Leaving the form by signing out skips it.
    noteOnboardingStep('onboarding_form', true);
    void signOut()
      .catch(() => null)
      .then(leave);
  };
  return { working, save, out };
}
