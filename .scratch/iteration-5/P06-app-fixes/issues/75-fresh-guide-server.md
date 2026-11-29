# 75: The 새내기 튜토리얼 becomes the 새내기 가이드, information only: the main server's half

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for review)
Blocked by: None.

Native files: none. Releases: the main server, before the app's OTA update of ticket 76, which is the app's half.

## What happens now

The 새내기 튜토리얼 (tickets 60 and P15-53) asks a User to start each of its twelve quests and to press ✓ 완료, shows n/N, and can be stopped. On the main server:

- **The content.** `content/tutorial.yaml` speaks of "이번 튜토리얼", and eight guide steps hold an emoji for their pin (`pinText`).
- **The Assistant.** It calls the feature 새내기 튜토리얼, tells where ✓ 완료 and 튜토리얼 그만하기 are, and `getTutorial` gives it the tutorial's state and each quest's status.
- **The order.** `findTutorialOrder` orders only the quests the User has not completed.

## What to build

The product owner decided on 2026-11-29: Users see the feature as **새내기 가이드**, which is information only. It has no completion, progress, "next" or stop. The English code names, the routes, the answers' shapes, the tables and the stored rows stay, with no migration, and an app from before keeps working against this server.

1. **Content.** No `pinText`; the schema keeps the optional field. The 관정 text loses "이번 튜토리얼에서는". `condition`, `completion` and `completionMessage` stay, since an earlier app shows them.
2. **Assistant.** Its rules and tools say 새내기 가이드, and 튜토리얼 is still understood. It never speaks of completing, starting, stopping or a User's status, and says that the list opens from the 새내기 가이드 button on the map or from 내 정보 › 새내기 가이드 › 보기. `getTutorial` gives no state, no status and no 완료 조건 (`condition`).
3. **Order.** `findTutorialOrder` orders every quest with a place, whatever the User completed, at most five, with its other rules as they were.
4. **Docs.** `main-server/README.md` and `GLOSSARY.md` (Tutorial).

## Must not break

- `GET /tutorial` and every `POST` under it, with their answers, for an app from before.
- The app's drawing of the `tutorial` Lookup, whose shape is unchanged.

## Acceptance

- [ ] The content holds no emoji, and calls nothing a User reads a tutorial or a quest (unit test).
- [ ] A content with `pinText` still parses (unit test).
- [ ] `getTutorial` gives the model no state, status or condition (integration test).
- [ ] A User who completed every quest gets the same order as one who completed none, five at most (integration tests).
- [ ] What the model reads names no button of an earlier app and no status (unit test).
- [ ] The routes' tests pass unchanged.

## Comments

### For the app's half (76), 2026-11-29

- The mock's `mobile/src/api/mock/data/tutorial-guides.json` is a copy of the content's guides, which `main-server/test/tutorial-mock-copy.unit.test.ts` compares. Until 76 copies it again, the test leaves `pinText` out of the comparison. 76 may then drop that exception.
- A guide of places side by side (`together`) without `pinText` shows the step's number on its pins in an earlier app.
- The card of `findTutorialOrder` needs nothing else from the app: its shape and its five stops are as they were, and "근거" lists the quests left out, as it did for a User who had completed none.

### P6 eval, 2026-11-29

Not run, since it calls a paid model. `eval/p6` is frozen, so its labels, `rules.md` and `tutorial.yaml` are left as they are. When the suite moves to C1:

- `p6-tutorial-progress` ("나 새내기 튜토리얼 어디까지 했지?") expects the status (학생증, 관정, 완료, 진행) and must be revised: the answer is now that 새내기 가이드 has no progress, and where its list opens.
- `rules.md` section 14 (the User's progress, and where the buttons are) must follow.
- The other seven `p6-tutorial` cases expect `getTutorial`'s facts, which are unchanged, but the prompt they run with is reworded, so they need a run.

### Agent usage (2026-11-29)

- Agent time: about 40 minutes in one session, an estimate from the transcript's timestamps, which includes the waits for test runs on a busy machine. The orchestrating session's time is not counted here.
- Tokens, this session alone (no subagents), up to this entry: about 4.5 million input, of which 3,690,431 were cache reads, 791,911 were cache writes and 52 were uncached; 33,931 output.
