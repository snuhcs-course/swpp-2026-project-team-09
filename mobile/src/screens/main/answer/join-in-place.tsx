/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import type { ShownRecruitingQuest } from '@/api/quest-parts-types';
import { Button } from '@/design-system';
import { useJoinFlow } from '../../party/use-join-flow';

// The 파티 decisions of 2026-11-29: a recruiting 파티's scene joins in place, as every join button does.
export function JoinInPlace({ quest }: { quest: ShownRecruitingQuest }): ReactElement {
  const flow = useJoinFlow();
  const post = flow.postOf(quest);
  const { label, done, busy } = flow.stateOf(post);
  return (
    <>
      <Button
        busy={busy}
        disabled={done}
        full
        onPress={() => {
          flow.ask(post);
        }}
      >
        {label}
      </Button>
      {flow.sheet}
    </>
  );
}
