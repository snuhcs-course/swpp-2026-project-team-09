/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Words that several friend screens say.

// What accepting does, said before a Friend Request or an Invite Link is accepted: one sentence on both screens.
export const ACCEPT_SAYS =
  '수락하면 친구가 되고, 서로의 위치를 지도에서 볼 수 있어요. 위치 공유는 친구마다 끌 수 있어요.';

// A change that got no answer, or failed in a way no other words cover.
export const NO_ANSWER = '연결하지 못했어요. 다시 시도해 주세요';

export function becameFriends(name: string): string {
  return `${name}님과 친구가 됐어요`;
}

export function alreadyFriends(name: string): string {
  return `${name}님과는 이미 친구예요`;
}
