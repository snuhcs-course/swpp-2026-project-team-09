# 76: The 새내기 튜토리얼 becomes the 새내기 가이드, information only (app)

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for review)
Blocked by: [75](75-fresh-guide-server.md), the server half, which is released first. The app works with a main server from before it too.

Native files: none. Releases: an app OTA update, after the main server's release of ticket 75.

## What happens now

Since P06-60 (#780), the freshman tutorial is a list of twelve quests that a User starts and completes.

- **Progress.** A quest is started by opening it and completed by ✓ 완료. The list counts "n / 12", marks 다음, 완료 and 진행 중, says "n / n" at the end, and has 튜토리얼 그만하기. 내 정보's row has 진행하기, 끄기, 그만하기 and ✕ by the state.
- **What the quests are.** Most of them only say where something is and how it works, and the app cannot check that any of it was done.
- **Places.** The list floats at the bottom of the screen and the guide's bar stands 8 under the status bar, 12 from the sides. The AI answer's time bar stands at 52 from the screen's top, 16 from the sides.
- **Pins.** Some pins hold an emoji (🍚, 🌙, 💬, 🖼) in place of the step's number.

## What to build

The product owner decided on 2026-11-29, with wireframes of the flow and of all thirty guide screens.

1. **Name.** 새내기 가이드 everywhere a User sees it. English names in code (`tutorial`) and the API's paths stay.
2. **No completion.** ✓ 완료, 다음, ←, 퀘스트 완료, the messages and banners, every count and tag, 튜토리얼 그만하기, 진행하기, 끄기, 그만하기, the 관정 check and its skip, and the ✓ of passed steps go. The app calls neither start nor complete, nor enable nor hide-row.
3. **List.** At the top, where the AI answer's time bar stands (`listsTop`), 16 from the sides (`ANSWER_TOP.side`): the title, ✕, the category tabs and the cards. It opens on the first category.
4. **Guide.** The bar at the same top, and the bar, the bubble and the tabs 16 from the sides. "새내기 가이드 · {category}" over the title. The bottom panel holds the steps' tabs alone, and is not there for a guide of one step or while a kind is chosen.
5. **Pins.** Always the step's number; `pinText` is not read. Passed steps and steps to come look alike. The shown step's pin is a round with a ring, with its place's name under it, as the wireframes draw it.
6. **Map pill.** "새내기 가이드" with an ✕ that hides it, shown as the start button was (`available`, `active`).
7. **내 정보.** A row for every User, with 보기 alone, which goes to the map and opens the list (`/main?tutorial=list`).
8. **A quest without a guide** (the content's schema allows one, and the app drops a guide it cannot read): a window of information in the list's panel, with its text, its places and its links, and no button but ✕. 지도에서 보기 and its pin go with it.
9. **Legal.** The privacy policy's sentence on 소속 has the new name and nothing else new.

## The pill's ✕ is kept on the account

`POST /tutorial/stop` writes `stoppedAt` from any state (`main-server/src/tutorial/tutorial.service.ts`), and `tutorialState` answers `stopped` for a User who was `available` or `active`, the two states in which the pill shows. `GET /tutorial` turns the tutorial on by itself only where `stoppedAt` is null, so the pill does not come back, on this phone or another. No new field or value on the phone is needed. An app from before this ticket shows such a User "그만두었어요" with 진행하기.

## Acceptance

- [ ] The list stands at `listsTop`, 16 from the sides, on the first category, with no word or button of completion (integration tests).
- [ ] A guide's bar stands at `listsTop`; a guide of one step, and the choice of a kind, have no bottom panel (integration tests).
- [ ] No pin holds an emoji, though a main server serves one (integration test).
- [ ] The pill's ✕ hides it on the account, and says so when the request fails (integration tests).
- [ ] 보기 of 내 정보 opens the list, for a User with and without the pill (integration tests).
- [ ] An answer of a main server without ticket 75 is read (integration test).

## Comments

### Where it differs from the wireframes (2026-11-29)

- The sides are 16, not 12, as the product owner decided after the wireframes.
- The parts inside a guide's bubble (chips, the online step's rows, the link button) keep the looks of P06-60. The wireframes draw them a little differently (grey chips without a line, for one), and no decision names them.
- With the sides at 16, "학생증(S-CARD) 발급받기" beside its kind's chip took three lines. The bar's buttons are now 36 wide (they were 40) and 4 apart, with the touch area at 48, so it takes two.
- The fit of a guide's places moved down with the bar, and the places side by side start as low as the ordered ones: 학생회관's pin was half under the bubble.

### Agent usage (2026-11-29)

- Agent time: about 1 hour 35 minutes in one session, an estimate from the transcript's timestamps, which includes the waits for test runs on a busy machine, two app bundles and the emulator. The orchestrating session's time is not counted here.
- Tokens, this session alone (no subagents), up to this entry: about 18 million input, of which about 16.5 million were cache reads, 1.3 million cache writes and about 110 uncached; about 100,000 output.
