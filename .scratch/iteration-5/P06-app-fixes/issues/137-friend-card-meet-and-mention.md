# 137: A Friend's card says 만나기, and the input mentions the Friend whose card it closes

Status: ready-for-human
Blocked by: nothing.

Native files: none. Migrations: none. Releases: none.

## What was wrong

The app owner on 2026-12-01 decided two changes to a Friend's card on the everyday map:

1. The card's first button reads "만나기", not "만나고 싶다".
2. With a Friend's card open, the input taking the focus puts "@이름" into it beforehand, by the existing "@" mention. Nothing else is added: no example questions, no new placeholder, and no chip.

## What changes

- One word throughout: the button (`MEET` in `meet-button.tsx`, the one source), the answer's pill "{name} · 만나기", the follow-up under a meet ("김민수랑 내일 만나기"), the main server's refusal offer ("만나기", which asks "민수랑 만나기"), the mock refusals, and the READMEs.
- `mentionAtFocus` (`features/assistant/mentions.ts`): the mention a pick from the "@" list would put in, of the person whose card the focus closed, while the field is empty and only if "@" offers that person.
- `useCardAsk`'s `onFocus` gives the user id of the person whose card it closed: a Friend's card, with or without their mark on the map, or a 파티 member's card. It gives null in the answer frame and for any other card. The AI input mentions that person.
- The planner's prompt lists "민수랑 만나기" beside "민수랑 만나고 싶어" as a way to ask for a meet, because the app's own buttons now send it.

## Acceptance

- [x] The button, the pill, the follow-up, and the refusal offer read 만나기 (`answer-meet`, `follow-ups.unit`, `assistant-refusal-meet-offer.unit`, failing before).
- [x] Focus with a Friend's card open: the card closes, the input holds "@이름 " in the Friend colour, the request carries `context.mentions` with the id, and one backspace takes it away whole (`friend-card-mention`, failing before).
- [x] Words already in the field stay, with no mention; a card closed before the focus puts nothing in (`friend-card-mention`).
- [x] A 파티 member who is no Friend gets no mention, because the main server drops mentions of anyone but the asker's Friends (`party-member-card-mention`, `mentions.unit`).
- [x] The answer frame gives no person (`use-card-ask.unit`).

## Comments

### Agent usage (2026-12-01)

- Agent time: about 3 hours over one session, including two context compactions. Waiting time during the orchestrator's hold is left out. This is an estimate.
- Tokens: no exact count is available to this session. As a rough guess, one Opus 5.5 session with no subagents used several million input tokens, mostly cache reads, plus a few hundred thousand cache writes and about 100k output tokens. This is an estimate, not a measurement.
