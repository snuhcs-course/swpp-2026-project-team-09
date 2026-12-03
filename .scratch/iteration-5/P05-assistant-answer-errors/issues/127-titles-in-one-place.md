# 127: A post's sittings get their titles in one place, for both Sources and for the sittings a Judgement adds

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none. Releases: the main server first, then the worker: the main server takes the new `name` and ignores the old `title`, while an older main server's strict schema would refuse a session with `name`.

## What happens now

- The worker titles extra.snu's sessions itself, "title (n회차)" by the page's row number, and ignores each row's 강좌명. SNU Now's posts get the post's title.
- A session a Judgement adds becomes an event titled like the post's first Draft, which on extra.snu is "title (1회차)": a post of eight weekly rounds could show two "(1회차)".
- The Judgement is shown the first Draft's title, "title (1회차)", as the post's title.

## What changes

|                                                                              | Was                                                   | Now                                                                                                                                                                         |
| ---------------------------------------------------------------------------- | ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Where titles are made                                                        | The worker (extra.snu), the Draft's copy (Judgement)  | `src/global-events/sitting-titles.ts`, the one rule, used when a post is stored and again at the end of the publication step                                                |
| One sitting                                                                  | The post's title                                      | The post's title                                                                                                                                                            |
| Several, no names (or every row's 강좌명 the same, or the programme's title) | extra.snu "title (n회차)" by row number; SNU Now none | "title (n회차)", counted by start order, sittings with no start last                                                                                                        |
| Several whose 강좌명s differ                                                 | "title (n회차)"                                       | "title · 강좌명"; one without a name is counted "(n회차)" among the unnamed                                                                                                 |
| A sitting a Judgement adds                                                   | The first Draft's title                               | Counted with the rest; the post's own events are given their titles again in the same transaction, but only Drafts nobody edited (version 1) and events that step published |
| An event published before (by an earlier step, or by an Administrator)       | —                                                     | Keeps its title                                                                                                                                                             |
| What the worker sends                                                        | `title: "title (n회차)"`                              | `name`: the 강좌명 unless it is the programme's title or `-`; the session row in the description ends ` / 강좌명: …` when the rows' 강좌명s differ                          |
| The post's title                                                             | Not kept                                              | `source_posts.title`; each session's `source_post_sessions.name` (migration `20261203120000_post_titles_and_session_names`: two nullable columns, nothing rewritten)        |
| What the Judgement is shown as the title                                     | The first Draft's title                               | The post's own title where it was kept                                                                                                                                      |

Stored data: production's published events keep their titles: no data migration. Posts stored before the Release have no `title`, so their Drafts are not retitled at all. The rows' `title` the older worker sends is accepted and not used.

Periods' days, titled "(n회차)" counting open days only (the decisions page's word since 21:04; the brief's "(n일차)" is no longer used), come with ticket 129 (one event per open day) and the Judgement's names with ticket 128.

## Measured: set C, development part, three steps, policy time-and-place, both Sources (scorer of collection-set-2, merged at 8ddcb68b0)

Titles in ② are the titles each system stores (rules alone: computed by the scorer from the post's title; rules then the saved Judgement: from `readingOf`, which mirrors the step).

| Run                                    | ① posts found | ② sittings found | ② title right | ② posts with every sitting right | ③ published right | ③ found | ③ wrong |
| -------------------------------------- | ------------- | ---------------- | ------------- | -------------------------------- | ----------------- | ------- | ------- |
| Rules alone, before 127                | 18/54         | 25/104           | 20/25         | 11/54                            | 23/25             | 23/62   | 2       |
| Rules alone, after 127                 | 18/54         | 25/104           | 12/25         | 10/54                            | 23/25             | 23/62   | 2       |
| Rules then saved Judgement, before 127 | 53/54         | 94/104           | 28/94         | 18/54                            | 32/36             | 32/62   | 4       |
| Rules then saved Judgement, after 127  | 53/54         | 94/104           | 32/94         | 19/54                            | 32/36             | 32/62   | 4       |

The rules-alone run's fall is the gold, not the code: its title for c-157 is "Group Counseling Program <Rethinking Relationships> (1회차)", the old first Draft's title, so its eight sittings are "… (1회차) (n회차)" (8 of the 8). The other titles graded wrong after the change: the scorer titles one sitting that has a name "title · name" (c-003, c-020, c-029, c-037, c-075, c-078, c-094), while the decision is the post's title alone; c-031's two names come from the Judgement (ticket 128); c-113's days from ticket 129. Both scorer points were sent to the collection-set-2 session.

## Acceptance

- [x] `main-server/test/sitting-titles.unit.test.ts`: one sitting, with or without a name; unnamed by start order, no start last; a shared name or the title as name counted; names that differ; unnamed among named.
- [x] `main-server/test/post-titles.unit.test.ts`: a Draft and an event published in the step retitled; a title copied from the first Draft ("(1회차)" on the second sitting, the old fault) corrected; published before, edited, discarded left; one sitting back to the post's title.
- [x] `worker-server/test/extra-snu-page-parser.unit.test.ts`: no session `title`; no `name` when the 강좌명 is the programme's title; names where they differ, and on the description's row. Failed before the change.
- [x] `main-server/test/source-posts.integration.test.ts`: an older worker's `title` ignored and the sessions counted by start; names that differ; the post's title stored. Run once with the integration files of the step (`judgement-sessions`, `judgement-publication`, `publication-step`, `same-event-judged`, `same-event-titles`, `same-event-detach`): 81 passed.
- [x] `main-server/README.md` and `worker-server/README.md` say where titles are made.

## Comments

### Agent usage (2026-12-03)

- Agent time: tickets 125 to 130 were done together in one session, about 1 h 20 min of agent work in all (20:35–21:55 KST, an estimate that includes waiting on test runs), no subagents. Split evenly, about 13 min a ticket.
- Tokens: the app does not report the input/output split or the cache reads and writes for this session. Estimate for the six together: about 25M input, nearly all cache reads, about 1M cache writes, and about 150,000 output.
- Model calls of the evaluation (ticket 128 only): USD 0.031, Haiku 5.5 through OpenRouter, 42 calls.
