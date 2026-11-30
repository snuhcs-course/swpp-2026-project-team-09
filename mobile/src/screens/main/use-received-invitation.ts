/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query';
import { type RefObject, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { MapScene } from '@/api/assistant-types';
import { ApiError } from '@/api/errors';
import type { InvitationCard } from '@/api/invitation-card-types';
import { invitationCardQuery, QUEST_INVITATIONS_KEY } from '@/api/queries';
import type { LatLng } from '@/api/types';
import { useToast } from '@/design-system';
import { type CardView, cardId, invitationIdOf } from '@/features/map/adapter';
import { partySceneOf } from '@/features/party/party-scene';
import { type PartyActions, usePartyActions } from '../party/use-party-actions';
import type { Me } from './use-me';
import type { Selection } from './use-selection';

export interface ReceivedInvitation {
  // The card of a received invitation is on screen.
  shown: boolean;
  // Null while it is read, or when the read failed.
  card: InvitationCard | null;
  failed: boolean;
  retry: () => void;
  // The step whose mark on the map was pressed, numbered from 1, until another invitation shows; null for none.
  step: number | null;
  showStep: (step: number) => void;
  // The party scene of the invitation: its steps numbered on the map, null while it is read.
  scene: MapScene | null;
  // 수락 or 거절 of this invitation is on its way: neither takes a press.
  busy: boolean;
  accept: () => void;
  decline: () => void;
  closeCard: () => void;
}

export const INVITATION_GONE = '이미 끝난 초대예요';
const DECLINED = '초대를 거절했어요';

// The invitation's card is read with the User's position at that moment, while the User is on campus.
function useCardRead(invitationId: string | null, position: LatLng | null): UseQueryResult<InvitationCard> {
  const where = useRef(position);
  useEffect(() => {
    where.current = position;
  });
  return useQuery({
    ...invitationCardQuery(invitationId ?? '', () => where.current),
    enabled: invitationId !== null,
  });
}

// The ids of the invitations answered on this phone, or whose answer is on its way.
type Answering = RefObject<Set<string>>;

// The selected invitation's card left the cards: the list of invitations came again without it, as after the Leader
// cancelled it or it was answered on another device; one answered here is no news. The selection drops the card itself.
// `selectedId` is the selected invitation's card id.
function useEndedOnList(selectedId: string | null, cards: readonly CardView[], answering: Answering): void {
  const showToast = useToast();
  const before = useRef(selectedId);
  useEffect(() => {
    const was = before.current;
    before.current = selectedId;
    if (was === null || was === selectedId || cards.some(({ id }) => id === was)) {
      return;
    }
    if (!answering.current.has(invitationIdOf(was) ?? '')) {
      showToast(INVITATION_GONE, undefined, 'alert');
    }
  }, [selectedId, cards, showToast, answering]);
}

// 수락 and 거절, each as the 파티 tab's buttons do it, once for each invitation. Done, the toast says so, and the card
// closes while that invitation's card is still the one selected (`selectedId`, a card's id).
function useAnswers(
  card: InvitationCard | null,
  selectedId: string | null,
  closeCard: () => void,
  answering: Answering,
): Pick<ReceivedInvitation, 'busy' | 'accept' | 'decline'> {
  const actions = usePartyActions();
  const showToast = useToast();
  const [sending, setSending] = useState<readonly string[]>([]);
  const selected = useRef(selectedId);
  useEffect(() => {
    selected.current = selectedId;
  });
  const answer = async (does: PartyActions['accept'], done: string | null): Promise<void> => {
    if (card === null || answering.current.has(card.id)) {
      return;
    }
    const { id } = card;
    answering.current.add(id);
    setSending((ids) => [...ids, id]);
    const answered = await does(card);
    setSending((ids) => ids.filter((each) => each !== id));
    if (!answered) {
      answering.current.delete(id);
      return;
    }
    if (done !== null) {
      showToast(done);
    }
    if (selected.current === cardId.invitation(id)) {
      closeCard();
    }
  };
  return {
    busy: card !== null && sending.includes(card.id),
    accept: () => void answer(actions.accept, null),
    decline: () => void answer(actions.decline, DECLINED),
  };
}

// A read refused with 404: the invitation waits no more. The card closes with a toast, and the list of invitations is
// read again, so that the invitation leaves the 파티 tab and the cards.
function useGoneOnRead(gone: boolean, closeCard: () => void): void {
  const queryClient = useQueryClient();
  const showToast = useToast();
  useEffect(() => {
    if (gone) {
      showToast(INVITATION_GONE, undefined, 'alert');
      closeCard();
      void queryClient.invalidateQueries({ queryKey: QUEST_INVITATIONS_KEY, exact: true });
    }
  }, [gone, showToast, closeCard, queryClient]);
}

// The party scene of a card, or none when no step has a place: the everyday map then stays, as nothing is to be
// fitted.
function sceneOf(card: InvitationCard | null): MapScene | null {
  const scene = card === null ? null : partySceneOf(card.steps);
  return scene === null || scene.places.length === 0 ? null : scene;
}

// The invitation the User received whose card is selected, shown while the answer frame is not: its card, read
// from the main server, and its party scene. An invitation that waits no more closes with a toast.
export function useReceivedInvitation(
  selection: Selection,
  cards: readonly CardView[],
  { position }: Pick<Me, 'position'>,
  framed: boolean,
): ReceivedInvitation {
  const { selected, close: closeCard } = selection;
  const selectedId = selected?.id ?? null;
  const selectedInvitation = selectedId === null ? null : invitationIdOf(selectedId);
  const invitationId = framed ? null : selectedInvitation;
  const read = useCardRead(invitationId, position);
  const gone = read.error instanceof ApiError && read.error.status === 404;
  useGoneOnRead(gone, closeCard);
  const answering = useRef(new Set<string>());
  useEndedOnList(selectedInvitation === null ? null : selectedId, cards, answering);
  const card = invitationId === null ? null : (read.data ?? null);
  const scene = useMemo(() => sceneOf(card), [card]);
  const [pressed, setPressed] = useState<{ id: string; step: number } | null>(null);
  const step = pressed !== null && pressed.id === invitationId ? pressed.step : null;
  const showStep = useCallback(
    (shown: number): void => {
      if (invitationId !== null) {
        setPressed({ id: invitationId, step: shown });
      }
    },
    [invitationId],
  );
  const answers = useAnswers(card, selectedId, closeCard, answering);
  return {
    shown: invitationId !== null,
    card,
    failed: read.isError && !gone,
    retry: () => void read.refetch(),
    scene,
    step,
    showStep,
    ...answers,
    closeCard,
  };
}
