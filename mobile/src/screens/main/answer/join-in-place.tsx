/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import type { ShownRecruitingQuest } from '@/api/quest-parts-types';
import { ButtonRow } from '@/design-system';
import { useJoinFlow } from '../../party/use-join-flow';

// The 파티 decisions of 2026-11-29: a recruiting 파티's scene joins in place, as every join button does.
export function JoinInPlace({ quest }: { quest: ShownRecruitingQuest }): ReactElement {
  const flow = useJoinFlow();
  const post = flow.postOf(quest);
  const { label, done, busy } = flow.stateOf(post);
  return (
    <>
      <ButtonRow
        main={{
          label,
          busy,
          disabled: done,
          onPress: () => {
            flow.ask(post);
          },
        }}
        size="bar"
      />
      {flow.sheet}
    </>
  );
}
