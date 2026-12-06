/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-27  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { apiClient } from '@/api/client';
import { readKept } from '@/storage/kept';
import { CONSENT_VERSION, keepConsent } from './kept-consent';

// The two ways the User changes the account's consent. Each is sent first and kept on the phone only once the account
// took it: a refusal or no answer is thrown and nothing is kept. Once it is taken, a phone that cannot keep the copy
// changes nothing for the User now: the next sign-in or Lobby writes the account's again.

// "동의하고 시작": the current version of the legal documents, with the choice on usage data, which is the consent
// screen's usage row as it stands: not ticked is false, a choice made (P08 ticket 20). The earlier phone-only
// consent (`consented`) is set false with it. That flag stood for version 1 (ticket 11's quiet carry-over); since
// version 2 (ticket 18) it no longer stands for an agreement, and the consent screen asks whoever holds it.
export async function agreeToDocuments(usage: boolean): Promise<void> {
  await apiClient.agreeToConsent(CONSENT_VERSION, usage);
  await keepConsent({ version: CONSENT_VERSION, usage }, { consented: false }).catch(() => null);
}

// "사용 기록 보내기" in 내 정보: the choice alone. The version stays, and nothing is asked again.
export async function chooseUsage(usage: boolean): Promise<void> {
  await apiClient.setUsageConsent(usage);
  await readKept()
    .then(({ consent }) => keepConsent({ ...consent, usage }))
    .catch(() => null);
}
