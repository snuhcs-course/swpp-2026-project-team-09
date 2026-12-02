# 21: Beta: the Assistant's answer kind, its time, a cancel, and the buttons pressed under it

Parent: [P08 spec](../spec.md), [Beta additions](../spec.md#beta-additions) (rows 7, 8, 9 and 12)
Status: needs-triage
Priority: must (rows 7 to 9), good (row 12)
Blocked by: 18 to ship

Native files: none. Releases: an over-the-air update.

## What happens now

- `askAssistant` in `mobile/src/features/assistant/tracked-requests.ts` wraps `apiClient.askAssistant` in
  `trackAction({ action: 'assistant_reply' })` (`mobile/src/telemetry/actions.ts`), which sends `_requested`, then
  `_completed` or `_failed` with no other property.
- `answerTo` in `features/assistant/assistant-bubble.ts` turns the reply into a bubble. The reply's shape
  (`AssistantReply` in `api/assistant-types.ts`) tells what it is: `answer`/`answers` with an `input.kind` (a meal, a
  meeting, events, a study area, a new recruiting Quest), `proposal` (a 파티 Proposal), `lookup`, `guide` (새내기
  가이드), library cards, `offers`, `steps`.
- `useChat` (`features/assistant/use-chat.ts`) drops a reply that comes after 그만 (`stop`), 새 대화 or a new message
  (`takeBack`); the request is not aborted.
- The buttons under an answer (a Proposal's 만들기, a card's 참여, a library card's 예약, an answer's 여기로 or 저장, 가는
  길) are in `screens/main/answer/` and `screens/main/chat-*.tsx`; pressing them sends nothing.

## What to build

- **`answerKind(reply)`**, a pure function in the assistant feature, giving `plan`, `party`, `event`, `lookup`, `study`,
  `library`, `fresh_guide` or `text` (none of these, a refusal among them). A reply of several requests takes its first
  answer's kind.
- **`assistant_reply_completed`** gains `answer_kind`, `has_action` (the bubble shows at least one action button) and
  `steps` (the number of requests, 1 for most); `_completed` and `_failed` gain `duration_ms`, measured by the layer
  from `_requested`.
- **`assistant_reply_cancelled`** with `how` `stopped`, `new_conversation` or `sent_again`, sent when one of these
  happens while a reply is awaited.
- **`assistant_action_pressed`** with `button` (`create`, `join`, `book`, `save`, `route`) and the `answer_kind` of the
  bubble it is under, from each action button of a reply. The layer keeps it for ticket 22's `origin`.
- The registry gains the words; the mobile README's "Usage data" says the above.

## Must not break

- What a reply shows, and the chat's handling of a late reply.
- `trackAction`'s other actions, and its rule that PostHog never fails a request.

## Acceptance criteria

- [ ] `answerKind` gives the right word for a reply of each kind and for a plain reply. (Unit test over fixtures.)
- [ ] A reply sends `_completed` with its kind, `has_action` and `duration_ms`; a failure sends `duration_ms`.
      (Integration test of the chat over the fake main server.)
- [ ] 그만, 새 대화 and a new message while waiting each send `assistant_reply_cancelled` with its `how`; nothing is sent
      when no reply is awaited. (Integration.)
- [ ] Each action button sends `assistant_action_pressed` with its `button` and kind. (Integration.)
- [ ] No property holds the answer's text or anything of its cards. (Type-level test on the registry.)
- [ ] The fingerprint is unchanged.

## Comments
