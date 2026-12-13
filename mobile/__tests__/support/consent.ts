/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type { userEvent } from '@testing-library/react-native';
import { screen } from './app';
import { CONSENT_ALL, type ConsentItem, consentItemLabel } from '@/screens/consent-screen';
import { USAGE_ASK } from '@/screens/consent-usage-ask';

// The consent screen's rows (P08 ticket 20), as a User ticks them before "동의하고 시작", and the ask that follows a
// press with the usage row not ticked (P08 ticket 23).

// "동의하고 시작" with the usage row not ticked, and then the ask's "보내지 않고 시작": the User starts without usage
// data.
export async function startWithoutUsage(user: User): Promise<void> {
  await user.press(screen.getByRole('button', { name: '동의하고 시작' }));
  await user.press(screen.getByRole('button', { name: USAGE_ASK.startWithout }));
}

type User = ReturnType<typeof userEvent.setup>;
type Box = ReturnType<typeof screen.getByRole>;

function ticked(box: Box): boolean {
  const state: unknown = box.props.accessibilityState;
  return typeof state === 'object' && state !== null && 'checked' in state && state.checked === true;
}

export const REQUIRED_ITEMS: readonly ConsentItem[] = ['terms', 'privacy', 'location'];

// One row's checkbox: a document's, or the item on usage data's.
export function consentBox(item: ConsentItem): Box {
  return screen.getByRole('checkbox', { name: consentItemLabel(item) });
}

// "전체 동의".
export function allBox(): Box {
  return screen.getByRole('checkbox', { name: CONSENT_ALL.title });
}

async function setTick(user: User, item: ConsentItem, to: boolean): Promise<void> {
  if (ticked(consentBox(item)) !== to) {
    await user.press(consentBox(item));
  }
}

// Leaves the three required rows ticked and the usage row not: the answer no on usage data. A row ticked already is
// left alone, and the usage row is cleared.
export async function tickRequired(user: User): Promise<void> {
  await setTick(user, 'terms', true);
  await setTick(user, 'privacy', true);
  await setTick(user, 'location', true);
  await setTick(user, 'usage', false);
}

// Leaves every row ticked, the usage row among them, with "전체 동의": the answer yes on usage data.
export async function tickAll(user: User): Promise<void> {
  if (!ticked(allBox())) {
    await user.press(allBox());
  }
}
