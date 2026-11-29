/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { PostView } from '@/features/party/posts';
import { joinStateOf } from '@/screens/main/answer/join-in-place';

// The 파티 decisions of 2026-11-29: a recruiting 파티's scene joins in place, "신청했어요" for an Approval one.
// Partitions of the post: Open and Approval, before and after the press; a request that already waits; one the User
// holds. Expected values: the decisions' words and the post's own "참여하기" / "참여 신청".

type Shown = Pick<PostView, 'joinPolicy' | 'role'>;

const OPEN: Shown = { joinPolicy: 'open', role: { kind: 'open' } };
const APPROVAL: Shown = { joinPolicy: 'approval', role: { kind: 'approval', requestId: null, removed: false } };

describe('The scene’s join button', () => {
  it.each([
    ['an Open 파티 before the press', OPEN, false, { label: '참여하기', done: false }],
    ['an Open 파티 joined', OPEN, true, { label: '참여했어요', done: true }],
    ['an Approval 파티 before the press', APPROVAL, false, { label: '참여 신청', done: false }],
    ['an Approval 파티 asked', APPROVAL, true, { label: '신청했어요', done: true }],
    [
      'a request that already waits',
      { joinPolicy: 'approval', role: { kind: 'approval', requestId: 'r1', removed: false } } satisfies Shown,
      false,
      { label: '신청했어요', done: true },
    ],
    [
      'a 파티 the User holds',
      { joinPolicy: 'open', role: { kind: 'holder' } } satisfies Shown,
      false,
      { label: '참여했어요', done: true },
    ],
  ])('says %s', (_, post, joined, expected) => {
    expect(joinStateOf(post, joined)).toEqual(expected);
  });
});
