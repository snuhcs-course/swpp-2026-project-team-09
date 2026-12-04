# 147: The 22 interest topics are chosen on 관심사, and profile hashtags no longer match

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none.

## What happens now

The main server matches interests to events and recruiting 파티 by a fixed list of 22 topics (`main-server/src/interests/list.ts`). On the interest-fit evaluation, an interest that is one of the topics gets precision 0.75 and recall 0.97; a free word that the server reads into a topic gets 0.12 and 0.94. The app offered only free words: chips on the first run's interests card and the Assistant. The profile's hashtags were also read as free words and marked the map.

## What changes

|                                  | Was                                    | Now                                                                                                                                                                                                 |
| -------------------------------- | -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 관심사                           | 프로필 관심사, then 맡겨 둔 관심       | 관심 주제 first: the 22 topics in three equal columns (`ToggleGrid`), a tap keeps or drops one at once; then 맡겨 둔 관심 (the other watched interests, "→ 운동 주제로 맞춰요"); then 프로필 관심사 |
| A chosen topic                   | —                                      | A watched interest whose words are the topic's name, told by notification as any watched interest                                                                                                   |
| The topic names in the app       | —                                      | `GET /interests/topics`, read once (`interestTopicsQuery`, never stale); the mock answers the same names                                                                                            |
| First run, step 2                | Eight chips and "{n}개 맡기기"         | "관심 주제 고르기" opens 관심사; the card is answered once the User holds a watched interest, as step 1 is by a Class                                                                               |
| `InterestsService.watch`         | Every word read by the model           | Words that are exactly a list name are kept as that topic without the model                                                                                                                         |
| Matching (`matches()`, the tool) | Hashtags' topics and watched interests | Watched interests only; `hashtagTopics` and its per-pod memory removed                                                                                                                              |
| `INTERESTS_MAX`                  | 20                                     | 40: all 22 topics and spoken interests                                                                                                                                                              |

Limits: existing hashtags stop marking the map. Interests kept before the list keep their old topics (`TOPICS_RELIST` is not part of this change).

## Acceptance

- [x] `main-server/test/interests-service.unit.test.ts`: a list name is kept as that topic with no model call; other words go to the model; 22 topics and one more fit; matching reads no profile and matches nothing without a watched interest.
- [x] `main-server/test/interests.integration.test.ts`: the topic route answers the 22 names; a list name is kept without a model call; the 41st is refused.
- [x] `main-server/test/interest-news.integration.test.ts`: a hashtag matches nothing.
- [x] `mobile/__tests__/me-interests.integration.test.tsx`: the grid, choosing (cell disabled while in flight), dropping, a failed change going back, spoken interests listed apart.
- [x] `mobile/__tests__/main-first-run-answers.integration.test.tsx`: the button opens 관심사; coming back with a topic answers the card; coming back with none keeps it; 나중에 passes.
- [x] Emulator pictures at 360 x 800 dp: 관심사 with none chosen, with three chosen, scrolled down, and the first run's step 2.

## Comments

### Agent usage (2026-12-04)

- Agent time: about 1.3 h (an estimate), one subagent session, including the emulator pictures.
- Tokens: the session does not report its own split. Estimate: about 9M input, nearly all of it cache reads, about 0.4M cache writes, and about 60,000 output. No model calls outside the session.
