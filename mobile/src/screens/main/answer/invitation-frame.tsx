/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import type { Room } from '../layout';
import type { ReceivedInvitation } from '../use-received-invitation';
import { InvitationButtons, ReceivedInvitationCard, whoseOf } from './received-invitation-card';
import { SceneFrame } from './scene-frame';

// What a screen reader says for the sheet's ✕.
const CLOSE_INVITATION = '초대 닫기';

interface InvitationFrameProps {
  invitation: ReceivedInvitation;
  room: Room;
  onHeight: (height: number) => void;
  // The time bar's height, which the map keeps clear at its top.
  onBarHeight: (height: number) => void;
}

// The received invitation as its party scene (`SceneFrame`), with 거절 · 수락 under the sheet.
export function InvitationFrame({ invitation, room, onHeight, onBarHeight }: InvitationFrameProps): ReactElement {
  const { card, failed, busy, accept, decline, closeCard, retry, step } = invitation;
  return (
    <SceneFrame
      actions={card === null ? null : <InvitationButtons busy={busy} onAccept={accept} onDecline={decline} />}
      closeLabel={CLOSE_INVITATION}
      gatheringAt={card?.gathering?.startAt ?? null}
      kicker={whoseOf(card)}
      onBarHeight={onBarHeight}
      onClose={closeCard}
      onHeight={onHeight}
      questId={card?.quest.id ?? null}
      room={room}
      sceneId={card?.id ?? null}
      steps={card?.steps ?? null}
      testID="invitation"
    >
      <ReceivedInvitationCard
        busy={busy}
        card={card}
        failed={failed}
        framed
        onAccept={accept}
        onClose={closeCard}
        onDecline={decline}
        onRetry={retry}
        step={step}
      />
    </SceneFrame>
  );
}
