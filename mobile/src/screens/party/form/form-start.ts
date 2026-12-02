/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { emptyForm, formOf, type PartyForm } from '@/features/party/making';
import type { FormProps } from './use-form-state';

// The form at the start: the edited Quest's, the Proposal's, or a new one's, 비공개 when opened from a Friend.
export function startForm({ quest, questEvent, friendId, proposal, alone = false }: FormProps): PartyForm {
  if (quest !== null) {
    return formOf(quest, questEvent);
  }
  if (proposal !== null) {
    return proposal.form;
  }
  if (alone) {
    return { ...emptyForm(), visibility: 'private', capacity: 1 };
  }
  return friendId === null ? emptyForm() : { ...emptyForm(), visibility: 'private' };
}

// The Friends chosen at the start: the Proposal's, or the Friend a new one was opened from.
export function startChosen({ quest, friendId, proposal }: FormProps): string[] {
  if (quest !== null) {
    return [];
  }
  if (proposal !== null) {
    return proposal.chosen;
  }
  return friendId === null ? [] : [friendId];
}
