# 124: A question from a Global Event's card is answered from the event's whole description

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none. Releases: the main server first, then the app. A main server before this ticket refuses the app's `card: { kind: 'event', … }`.

## What happens now

A question asked from an event's card ("「해외탐방 설명회」(행사)에 대해: 연사가 누구야?", "요약해 줘") is answered from the first 150 characters of the event's description. The app sends only the event's name in the words, no key. The card rule sends the model to `searchGlobalEvents`, whose candidates cut each description at `DESCRIPTION_MAX = 150` for a list of up to 30. A speaker, a deadline, or a way to apply further down the body never reaches the model.

## What changes

|                                        | Was                                    | Now                                                                                                                                                                                                                                   |
| -------------------------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The app's request from an event card   | The name in the words only             | Also `context.card = { kind: 'event', key: <event id> }`                                                                                                                                                                              |
| What the model reads after the message | Nothing for an event                   | `[Card: event <id>]`                                                                                                                                                                                                                  |
| The tool for one event                 | None: `searchGlobalEvents` by the name | `readGlobalEvent(id)`: one published event that has not ended, its description whole up to 6,000 characters (`descriptionCut: true` past it), times, place, post address; given to every app                                          |
| The description's wrapping             | Others' text                           | Others' text, unchanged                                                                                                                                                                                                               |
| An unknown, draft, or ended id         | (no key)                               | `result: 'none'` with the reason; the rule says to go by the name then, as for a guide key not found                                                                                                                                  |
| A card key that is not a UUID          | (no key)                               | The request is refused (400), as a card of an unknown kind is                                                                                                                                                                         |
| `searchGlobalEvents`'s candidates      | 150 characters each                    | 150 characters each, unchanged                                                                                                                                                                                                        |
| `CARD_CONTEXT_RULE`                    | 행사: searchGlobalEvents               | 행사: readGlobalEvent with the line's id, else searchGlobalEvents; a question about one event (summary, speaker, how to apply) is answered from the whole description, and when it does not hold the answer the reply says so plainly |

The bound: the longest description the collectors parse from their saved campus pages (`worker-server/test/pages/`) is 3,634 characters (an extra.snu.ac.kr programme), and the others are 312 to 1,456. 6,000 keeps any such post whole while a body of many pages cannot fill the model's context.

## Acceptance

- [x] `main-server/test/assistant-event-card.unit.test.ts`: the `[Card: event <id>]` line, a non-id key refused, the rule and the tool in every app, the whole body past character 150, the cut past 6,000, none for an id not found.
- [x] `main-server/test/assistant-event-card.integration.test.ts` (scripted model, database): a question from an event card reaches the model with the line and gets the speaker past character 150; the 6,000 cut; ended, draft, and unknown ids answer none; a non-id key is refused; a search of two events still cuts each at 150.
- [x] `mobile/__tests__/features/card-context.unit.test.ts`: an event card's context sends `{ kind: 'event', key: <event id> }`.
- [ ] Not checked with a model: the tests read the built prompt and the tools' output, with the scripted model in the model's place.

## Comments

### Agent usage (2026-12-03)

- Agent time: about 1 h (an estimate), one session, much of it waiting on test runs. No subagents.
- Tokens: the app does not report the input/output split or the cache reads and writes for this session. Estimate: about 6M input in total, nearly all of it cache reads, about 0.2M cache writes, and about 40,000 output.
