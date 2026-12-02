# 22: Beta: where an action started, and solo plans

Parent: [P08 spec](../spec.md), [Beta additions](../spec.md#beta-additions) (rows 10 and 11)
Status: needs-triage
Priority: must
Blocked by: 21 (`answer_kind` and `assistant_action_pressed`)

Native files: none. Releases: an over-the-air update.

## What happens now

- The 파티, join and seat actions send their stages through `trackAction` and `seatBooking` (`telemetry/actions.ts`),
  from `screens/party/form/use-send.ts`, `screens/party/use-party-actions.ts`, `screens/room/use-room-actions.ts`,
  `features/assistant/tracked-requests.ts` (`sendPlan`) and `screens/main/library/seat-booking.ts`. Nothing says
  whether an action began at an answer of the Assistant.
- A Plan taken alone (`sendPlan`'s first branch) and the 파티 form's 혼자 make a Quest taken alone and send nothing.

## What to build

- **The origin**: the layer keeps the `answer_kind` of the last `assistant_action_pressed` for 10 minutes, or until the
  User opens another tab. The next `_requested` of `party_creation`, `party_join`, `seat_booking` or
  `solo_plan_creation` takes it as `origin` and clears it; with none kept, `origin` is `none`. The `_completed` and
  `_failed` of the same action carry the same `origin`.
- **`solo_plan_creation_requested`, `_completed`, `_failed`** (with `reason` and `code`) around a Plan taken alone and
  the form's 혼자, through `trackAction`.
- Registry and README.

## Must not break

- Every action's request and its existing stages and properties.
- A Quest taken alone still sends no `party_creation_*`.

## Acceptance criteria

- [ ] A Proposal's 만들기 sends `party_creation_requested` with `origin` `party`; the 파티 form opened from the tab sends
      `none`. (Integration tests.)
- [ ] A quest card's press in the chat, then 참여 in the room within 10 minutes, sends `party_join_*` with the card's
      kind; after another tab, or after 10 minutes, `none`. (Integration, with the clock moved.)
- [ ] An origin is taken once. (Unit test of the layer.)
- [ ] A Plan taken alone and the form's 혼자 send the three solo stages, a refusal with its code. (Integration.)
- [ ] The fingerprint is unchanged.

## Comments
