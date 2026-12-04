# 평가 A·B의 기록 (P05 수집 C0)

평가 A(Draft AI 판정·발행)와 평가 B(같은 행사 판별)를 채점하는 고정 세트, 정답, threshold입니다. 메트릭의 정의는 `.scratch/iteration-3/P05-join-or-recruit/references/iter3-p5 메트릭.md` 2절과 4절에 있습니다. 라벨 방법은 `labels/GUIDE.md`, 세트를 만든 스크립트는 `.scratch/iteration-3/P05-join-or-recruit/collection-set-tools/`에 있습니다.

**실제 모델로 이 세트를 미리 돌리지 않습니다**(메트릭 4.1절 4번). 첫 run은 티켓 09입니다. 리허설은 세트에 없는 글로만 하고 결과를 커밋하지 않습니다. 세트를 만들 때 규칙 파서는 돌렸습니다. Draft를 고르는 데 필요하기 때문이며, 점수는 내지 않았습니다.

## 상태

| 항목                                      | 상태                                    |
| ----------------------------------------- | --------------------------------------- |
| 세트, 저장본, threshold                   | 완료 (2026-10-31)                       |
| 두 라벨러의 라벨, 일치도, 합의, gold 파일 | 완료 (2026-10-31)                       |
| C0 태그                                   | 완료 (2026-11-01)                       |
| 평가 A, B의 run (티켓 09)                 | 완료 (2026-11-02)                       |
| A02 기준선: Anthropic 경로의 A, B         | 완료 (2026-11-15), `../a02-baseline.md` |

## 실행

`pnpm eval:collection --run <이름> --part held-out`(main-server에서). DB 없이 저장본만 읽고, 실제 사이트를 받지 않습니다. 파서는 worker-server의 코드를 그 자리에서 불러오므로 worker-server에도 `pnpm install`이 필요합니다. `--part`를 주지 않으면 개발 세트만 읽습니다. 추적하지 않는 파일까지 깨끗한 트리에서만 돕니다. 결과는 `eval/results/collection-*.{json,md}`에 쌓이고, 남길 것은 `git add -f`로 커밋합니다.

| `--run`      | 평가 | 바꾼 것                                   | 모델                                    |
| ------------ | ---- | ----------------------------------------- | --------------------------------------- |
| `r0a`        | A    | 없음. 규칙만                              | 안 부름                                 |
| `judgement`  | A    | Judgement. B의 글도 함께 읽어 답을 저장   | 부름                                    |
| `r0b`        | B    | 없음. 같은 시작 + 제목 유사도(Dice ≥ 0.5) | 안 부름 (`--from`)                      |
| `title-rule` | B    | 08a 규칙 (`SAME_EVENT_TITLE_RULE=on`)     | 안 부름 (`--from`)                      |
| `ai-choice`  | B    | 08b AI 선택 (`SAME_EVENT_AI_CHOICE=on`)   | AI 선택만 부름 (`--from`으로 시각 읽음) |

- `--from <run.json>`은 저장된 답을 다시 씁니다. `--no-model`을 더하면 모델 없이 다시 채점합니다(메트릭 4.4절). 저장된 AI 선택이 지금 비교하는 회차를 담고 있지 않으면 없는 것으로 봅니다. 그래서 P12 전의 B run을 `--no-model`로 재생하면 전에는 비교하지 않던 회차에서 멈춥니다. 정상 동작입니다.
- Judgement가 스키마에 맞지 않으면 모델이 쓴 원문을 그 글의 저장된 답에 `rawText`로 함께 남깁니다(P12 AB-2). 운영 서버는 원문을 로그에 남기지 않습니다.
- 장소 이름 설정은 C2 바닥을 못 넘어 지웠습니다. 그 run(`--run place-name`)은 커밋 `fed4a2e0`에서만 다시 돌릴 수 있습니다(티켓 09).
- `--budget`은 USD 예산입니다. 기본 1이고, 넘으면 그 자리에서 멈춥니다.
- 채점 방법(회차 맞추기, 쌍의 도착 순서, D 지표)은 티켓 09의 Comments에 있습니다.

## 파일

| 파일                                          | 내용                                                |
| --------------------------------------------- | --------------------------------------------------- |
| `posts.yaml`, `posts/`                        | 글마다 Source, 키, 주소, 받은 시각과 저장한 HTML    |
| `set-a.yaml`, `set-b.yaml`                    | 항목마다 개발/보류, 고른 이유. 정답이 아닙니다      |
| `set-c.yaml`                                  | Set C: 200 posts drawn at random, `SET-C.md`        |
| `labels/*.owner.yaml`, `labels/*.second.yaml` | 두 라벨러의 원본. 합의 뒤에도 고치지 않습니다       |
| `labels/*.gold.yaml`                          | 합의된 정답. 평가는 이 파일로 채점합니다            |
| `labels/places.tsv`                           | 라벨에 쓰는 Place 230개와 그 id                     |
| `thresholds.yaml`                             | C1–C7, D1–D6의 바닥과 목표, R0, 바닥을 못 넘었을 때 |

`pnpm eval:collection:status`는 라벨의 빈칸 수와 일치도를 보여 줍니다. `test/eval-collection-set.unit.test.ts`는 세트의 구성과 파일 형식을 CI에서 검사합니다.

## 원문

- 2026-10-31 13:44–14:25(KST)에 2초 간격으로 받았습니다. 비교과 상세는 대기열(`wait.jsp`)을 거치므로 Playwright로 열었습니다. 정확한 시각은 `posts.yaml`에 있습니다. 예외로 개발 세트의 파서 픽스처 6건은 `worker-server/test/pages`의 2026-10-02 저장본입니다.
- 비교과 저장본에서는 익명 세션의 `OWASP_CSRFTOKEN` 값만 `REMOVED`로 지웠습니다. 나머지는 받은 그대로입니다. 공개된 글에 적힌 담당자 이메일과 전화번호도 남아 있습니다(기존 파서 픽스처와 같습니다). 모델로 보낼 때의 가림은 Judgement 단계의 일이고, 이 저장본을 입력으로 합니다.
- 받은 범위: SNU Now 177건(`bbsidx` 176900 이후), 비교과 303건(기본 목록의 80건 전부, 모집 마감 목록 212쪽 중 앞 25쪽에서 `PGM012002050` 이후, 스펙의 `PGM012002381`과 본문 링크의 `PGM012002266`). 건너뛴 글(로그인 필요)과 오류는 없었습니다.

## Set C (2026-12-03)

A second set, 100 posts of each Source drawn at random and scored on the rules and the AI together, with agent-made labels, a scorer in three steps and the experiments on how to use the AI: `SET-C.md`.

## Same-event misses (2026-12-03)

Why the same-event step missed most of set B's true pairs, what code removed, and the methods compared. Set B is the development set for this; set D is the test set, run once with the chosen method. Runner: `same-event-methods.run.ts` (`pnpm eval:collection:same-event`), every answer kept in `eval/results/same-event-methods/` (`answers-*.json`, with the model's raw text under `raw`; `pairs-*.json`; `table.md`). A rerun reads the kept answers and asks nothing.

### What happened to the 32 true pairs (held-out part, today's step, from the saved runs of A02's baseline, no call)

| First cause                                                                                                                  | Pairs | Examples                                                                                                                                  |
| ---------------------------------------------------------------------------------------------------------------------------- | ----- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Merged (the AI)                                                                                                              | 1     | b-023 버크만 x NCS 워크숍                                                                                                                 |
| The earlier post's session is a Draft a Judgement read (its place, or `timesConsistent`, failed), so it is never a candidate | 16    | b-064 취업역량강화특강 (SNU Now 178064 ↔ extra.snu Draft failing `timesConsistent`); b-096 OpenLnL ↔ LnL 퐁피두 탐방 (a place off campus) |
| Queued: the AI unsure                                                                                                        | 6     | b-029 LnL residents only ↔ OpenLnL, 10/19 언론 특강 ("신청 대상이 달라"); b-038 SHINE AI 4회차 ↔ the series overview's 4th session        |
| Queued: the link rule, not one to one                                                                                        | 3     | b-008 (SNU Now 177707 links a programme of 6 sessions; its own one session is the header's date); b-117 (links 15 posts of the series)    |
| No comparable time read on a side                                                                                            | 4     | b-003 모의직무적성검사 (the extra.snu post gives no time); b-108 면접 전략 특강 (neither post)                                            |
| Times more than a day apart                                                                                                  | 2     | b-100, b-110: the health-week overview 178085 read as one period 11-04..05 at 00:00 against programmes at 11:40 and 13:30 on 11-05        |

The 2 "times apart" and 4 "no time" pairs are readings (the Judgement's), not the step's: one event per day of a period (P05-129, branch `claude/collection-rules-3d8089`) is what would give b-100 and b-110 a candidate.

### What code changed (P05-140 to P05-146)

- **P05-140**, a title's day refuses another day: "(11월 4일 수요일)", "[2시간, 10/19]", "2026.10.28(수)"; not a range's first day nor a deadline. Without it P05-141 made 2 wrong merges (b-086, b-111: a Judgement read one health-week programme on 11-04 and 11-05, and the 11-05 reading met the next day's post of the same title).
- **P05-141**, Drafts a Judgement read are candidates, when the stored Judgement's checks let the session be compared (ADR 0014's bar): reached pairs 10/32 → 26/32. A later session that would be published is published and takes the Draft, so a publishable post is never hidden behind a Draft.
- **P05-142**, a post whose own time no rule read (one session, the header's date) and that links one programme of several sessions goes to the programme's first session. A linked Draft that only a Judgement read takes no post by link: it is never published, so the post goes on to the comparison, which takes that Draft into it.
- **P05-143**, the AI's instructions say what one sitting posted twice is (once on each website, once for one group of applicants and once for all, once as a series and once as its session) and what is no duplicate (another round, date or time; another cohort; a separate event the same day, even in the same room; in person against online; another role). The wording before is kept in `same-event-prompts.ts` for the rows asked with it.
- **P05-144**, ADR 0014 amended: a session whose place named no Place is attached when the AI answers same, not only when the starts are equal to the minute and one title holds the other. 15 hard negatives set B lacks are unit tests of what the rules keep apart before the AI is asked (`test/same-event-hard-negatives.unit.test.ts`).
- **P05-145**, the instructions add that two notices of one sitting may differ in title, wording, application period, who may apply and even the end they give: what decides is the same programme at the same start and place.
- **P05-146**, a session read over a period of days meets the events of its days, up to a week, not only those within a day of its start.
- The refusing rules no longer read the round a title is composed with ("title (n회차)", the worker's row number today and a count by start after P05-127): two posts of one event number their sittings apart. A round in the post's own words ("4회차 특강") still refuses.

### Methods on set B (held-out, 32 true pairs, 64 others; OpenRouter, Haiku 5.5)

"Merged" counts a pair whose new post's session went to the stored one, or the reverse (P05-141's adoption). "Fixed" is P05-140 to P05-142. Calls and cost are this comparison's own; `today` and `ai-every` read A02's saved Anthropic answers. 71 new posts. Measured again on 2026-12-04 after the link rule stopped attaching to a Draft a Judgement read, which is never published (b-008 had been counted merged though its post would have been hidden; now it reaches the AI); answers kept from before were reused, and only new questions were asked.

| Method                                                                                       | Merged       | Merged or queued | Wrong merges           | Reached (D3) | Queue (D4) | Calls            | USD per new post |
| -------------------------------------------------------------------------------------------- | ------------ | ---------------- | ---------------------- | ------------ | ---------- | ---------------- | ---------------- |
| Links only                                                                                   | 0/32         | 3/32             | 0                      | 10/32        | 8/83       | 0                | 0                |
| Links + today's title rule                                                                   | 0/32         | 3/32             | 0                      | 10/32        | 8/83       | 0                | 0                |
| Links + title Dice ≥ 0.3 (looser)                                                            | 5/32         | 8/32             | 0                      | 10/32        | 8/83       | 0                | 0                |
| Today (links, title rule, AI on what is left)                                                | 1/32         | 10/32            | 0                      | 10/32        | 16/83      | (saved)          | 0.0001           |
| AI on every candidate pair                                                                   | 1/32         | 10/32            | 0                      | 10/32        | 16/83      | (saved)          | 0.0001           |
| hangsha-server's way                                                                         | 21/32 caught | 21/32            | **11** (posts dropped) | 4/32         | 0/4        | 2                | 0.00002          |
| Fixed + links                                                                                | 1/32         | 2/32             | 0                      | 26/32        | 6/84       | 0                | 0                |
| Fixed + links + title rule                                                                   | 1/32         | 2/32             | 0                      | 26/32        | 6/84       | 0                | 0                |
| Fixed + links + Dice ≥ 0.3                                                                   | 17/32        | 18/32            | 0                      | 26/32        | 6/84       | 0                | 0                |
| Fixed + title rule + AI, wording before 143                                                  | 6/32         | 25/32            | 0                      | 26/32        | 29/84      | 32               | 0.00022          |
| Fixed + AI on every pair, wording before 143                                                 | 5/32         | 25/32            | 0                      | 26/32        | 30/84      | 32               | 0.00021          |
| **AI-led**: fixed candidates, links, no title rule, no refusing rule, wording 143            | 10/32        | 26/32            | 0                      | 26/32        | 31/84      | 37               | 0.00026          |
| AI-led with the refusing rules and the title rule                                            | 11/32        | 25/32            | 0                      | 26/32        | 24/84      | 32               | 0.00022          |
| **AI-led, the AI's "same" trusted for a session whose place failed**                         | **19/32**    | 26/32            | 0                      | 26/32        | 21/84      | (as AI-led)      | 0.00026          |
| The same with the rules                                                                      | 21/32        | 25/32            | 0                      | 26/32        | 13/84      | (as with rules)  | 0.00022          |
| AI-led, trusted, a period's days as candidates (P05-146)                                     | 19/32        | 28/32            | 0                      | 28/32        | 21/84      | 0 (answers kept) | 0.00026          |
| AI-led, trusted, P05-146, wording 145                                                        | 17/32        | 28/32            | 0                      | 28/32        | 23/84      | 37               | 0.00026          |
| The same, one tier up (Sonnet 5.5)                                                           | 17/32        | 28/32            | 0                      | 28/32        | 23/84      | 37               | 0.00449          |
| **As production runs: fixed, refusing rules, title rule off, P05-144, P05-146, wording 145** | **21/32**    | **28/32**        | 0                      | 28/32        | 13/84      | 32               | 0.00022          |

Spent on this comparison: USD 0.3756 in all (OpenRouter's listed prices; the Sonnet row USD 0.29 of it).

- **What the hand-written rules add on top of the AI:** no wrong merge prevented (0 with and without), 5 fewer calls of 36 and 7 fewer queued sessions. The pairs that differ (b-029, b-096 merged only with the rules; b-017 queued only without) are the AI's answers to different candidate lists, not a rule's decision.
- **hangsha-server's way** drops a whole SNU Now post whose body says 비교과 or names extra.snu.ac.kr. That catches 17 of the 21, and drops 11 posts of false pairs with them, each an event that stays only if extra.snu holds it under another post (set B does not say). Its candidate filter (same day, pair-of-letters Jaccard ≥ 0.16 at the same start, ≥ 0.58 at another hour) reaches 4 pairs; the AI with high confidence merged none that was wrong.
- **The Dice ≥ 0.3 title rule** reaches 17/32 with no call and no wrong merge, but its bar is tuned on these pairs: b-086's titles score 0.6 against the next day's programme and only P05-140 stops it.

### The choice

**As production runs, with P05-140 to P05-146**: 21/32 merged, 28/32 merged or queued, no wrong merge on set B, USD 0.00019 per new post. The candidates are those within a day, or within a period's days, including Drafts a Judgement read; the link rule is a free shortcut; the refusing rules leave out what they can tell apart; and the AI decides the rest, its "same" enough also for a session whose place failed (ADR 0014 as amended, P05-144). `SAME_EVENT_TITLE_RULE` stays off.

The AI-led rows without the refusing rules were measured to see what the rules add. They prevented no wrong merge, but they did add recall: without them each of the health-week post 177764's six sessions meets all six programmes of its two days, and with the wording of 145 the AI held four of them (b-035, b-048, b-075, b-109) that the rules' `different_times` leaves with one candidate each. The rules stay.

The wording of P05-145 turned LnL ↔ OpenLnL (b-029, b-096) from unsure to same. One tier up (Sonnet 5.5) answered as Haiku did, at 18 times the cost: not worth it.

The 11 left of 32:

- **Queued (7).** The health-week overview 178085 against its programmes (b-004, b-017, b-081, b-098, and with P05-146 b-100, b-110): its Judgement reads the programmes of 11-04 and 11-05 as one period at 00:00, so one session stands for six events and the AI answers unsure, rightly. Reading the overview per programme is the Judgement's work, not the step's. b-117: the 대면 and 비대면 posts of one SHINE AI lecture, linking 15 posts of the series; the label says same, while b-119, the same two kinds of post for the series' next lecture, says different. One of the two labels is wrong; the rule follows the labelling guide, where 대면 and 비대면 are not the same event. Pairing a link by start when the counts differ was considered for it and not built: on set B it would merge only b-117, and b-119 if its posts link each other.
- **Missed (4).** b-002 (리포트 집중지도) and b-003 (online mock aptitude test, taken any time over 10.16–10.25): both posts of each are no event to the Judgement, a span with no day people gather, which the labelling guide counts as no event; there is nothing to publish to merge. b-089: the SNU Now post recruits participants for the counselling group and is no event to the Judgement, while the extra.snu programme reads six sessions. b-108 (면접 전략 특강): neither post writes the talk's time ("일시 2026.11.09 00:00 이후" is when applications open). No safe rule exists without a time: equal titles alone cannot tell this talk from the same talk next semester, a hard negative in the unit tests. Each stays a Draft for an Administrator.

### The ADR 0014 change (P05-144)

The sentence it changes (ADR 0014, first paragraph): "It is attached on its own only when its title and start equal the event's, or when the AI answers that they are the same event, the starts are equal to the minute, and one normalised title holds the other; anything else waits in the Same-event queue." The change would attach such a session whenever the AI answers same, as a session that passed every check is.

A wrong merge there needs the AI to answer "same" for a session whose place named no Place, against another event within a day, which the narrow terms would have stopped because its start is another minute or neither title holds the other: two health-week programmes on the same lawn at different hours, or a talk whose place did not parse against another talk that day.

Set B (AI-led): the narrow terms held 18 sessions whose place failed. On 8 of them the AI answered same, all 8 right (b-035, b-048, b-075, b-090, b-093, b-094, b-105, b-109: the health-week posts against their programmes, AI.MED Talks 20th, 연구자 커리어 멘토링 7th), 0 wrong; on the other 10 it answered unsure or none, and they stay queued. 8 sessions is little evidence: none of them was a hard negative the AI called same.

### How this follows the course

The course's rules for evaluating an AI feature (Testing Documentation Guidelines p. 3; W8-1 "Testing (Part III)" pp. 28, 29, 33, 36; W11-1 p. 49; W11-2 "Alpha, Beta, and Release" p. 45), applied to the same-event step.

1. **k = 3 independent runs** of the AI choice per pair, for the chosen method (`chosen-r1` to `chosen-r3`, each asked afresh). Per kind of pair: p, the share of the N × 3 decisions that were right; pass@3, the pairs right at least once; and pass^3, the pairs right in all three. **pass^3 is the one that counts here**: a pair must be decided the same right way every time, and a merge in one run of three is still a wrong merge.
2. **Settings.** Model `anthropic/claude-haiku-5.5` through OpenRouter, as production calls it (`MODEL_IDS.openrouter`); the response names the dated model (`modelIds` in each `answers-*.json`). Temperature, top-p and seed are not sent, so the provider's defaults apply: OpenRouter takes no seed for this model, and each run is a sample. Structured output by the schema in `same-event-choice.ts`, at most 4,000 output tokens and 60 s per call, no retry but one on 429 or 529. Prompt: `INSTRUCTIONS` in `src/global-events/same-event-choice.ts` as of P05-145 (earlier wordings in `same-event-prompts.ts`). Reading: the Anthropic Judgements of A02's baseline (`collection-held-out-judgement-anthropic-cachebreakpoints-edd356ae.json`). Command, from `main-server/`, with the key exported for that command only:
   `SAME_EVENT_PROVIDER=openrouter SAME_EVENT_BUDGET=3 SAME_EVENT_METHODS=chosen-r1,chosen-r2,chosen-r3 pnpm eval:collection:same-event`.
3. **Balance.** Set B's held-out part: 32 true pairs against 64 others, of which 62 are hard negatives (34 another round, 21 same time another event, 7 in person or online) and 2 are other false pairs. Apart from it, 15 hard negatives written by hand are unit tests (`test/same-event-hard-negatives.unit.test.ts`), with 4 cases the candidates' window leaves out: they are written, not collected, so they are counted apart and never in a rate.
4. **Efficiency**: calls per post, tokens and latency per call, in the table below (latency is the call's time as the run measured it, one call at a time).
5. **Intervals.** Every rate below is k/N with its 95% Wilson interval, over set B's held-out part on the conditions in 2. Set B is small: an interval of 0.90–1.00 on 34 hard negatives is what "none merged" can show.
6. **Raw answers for audit**: `eval/results/same-event-methods/answers-<method>.json` keep each call's choices, the model's raw text by post (`raw`), its tokens, cost and latency; `pairs-<method>.json` each pair's result. A rerun reads them and asks nothing.
7. **Provenance.** Set B's labels are two people's, agreed (above, "정답의 출처"). Set D's are agents' (`SET-C.md`); before set D's figures are relied on, a person labels a calibration sample blind: `labels/d.calibration.md`, the 6 pairs the agents call the same event and 24 of the other 109 drawn with a fixed seed, with both posts' links. It has not been filled in yet.
8. **Freeze.** After its freeze a set's cases may be added, never removed or edited. Set B froze at the tag `eval-freeze-iter3-collection` (commit `e53fe85b`); set D at `111ea0dcb` (#1002), its last change; the written hard negatives at `47fdfb51b`.
9. **Results per run, against thresholds** (`proposed`, not yet ruled): wrong merges = 0 in all 3 runs; true pairs merged or queued in all 3 runs ≥ 26/32 (0.8, the target `d2.recall-with-queue` already has in `thresholds.yaml`, which the step can reach: of the 32, 4 have no event or no time on a side to compare).

| Kind                                                | N pairs | p (decisions right of N × 3) | pass@3            | pass^3            |
| --------------------------------------------------- | ------- | ---------------------------- | ----------------- | ----------------- |
| True pairs, merged                                  | 32      | 62/96 (0.55–0.73)            | 21/32 (0.48–0.80) | 20/32 (0.45–0.77) |
| True pairs, merged or queued                        | 32      | 84/96 (0.79–0.93)            | 28/32 (0.72–0.95) | 28/32 (0.72–0.95) |
| Hard negatives, another-round: not merged           | 34      | 102/102 (0.96–1.00)          | 34/34 (0.90–1.00) | 34/34 (0.90–1.00) |
| Hard negatives, same-time-another-event: not merged | 21      | 63/63 (0.94–1.00)            | 21/21 (0.85–1.00) | 21/21 (0.85–1.00) |
| Hard negatives, in-person-or-online: not merged     | 7       | 21/21 (0.85–1.00)            | 7/7 (0.65–1.00)   | 7/7 (0.65–1.00)   |
| Other false pairs: not merged                       | 2       | 6/6 (0.61–1.00)              | 2/2 (0.34–1.00)   | 2/2 (0.34–1.00)   |

Wrong merges per run (D1, strays included): 0, 0, 0.

| Per run                                                | Value                         |
| ------------------------------------------------------ | ----------------------------- |
| New posts                                              | 71                            |
| Calls                                                  | 32.0 (0.45 per new post)      |
| Tokens in / out                                        | 110782 / 9970                 |
| USD                                                    | 0.0161 (0.00023 per new post) |
| Latency per call, p50 / p95 (N = 96 calls over 3 runs) | 1690 ms / 5791 ms             |

| Run       | Date       | Commit                                                                       | Wrong merges = 0 (proposed) | Merged or queued ≥ 26/32 (proposed) | Merged |
| --------- | ---------- | ---------------------------------------------------------------------------- | --------------------------- | ----------------------------------- | ------ |
| chosen-r1 | 2026-12-04 | `47fdfb51b` + the k-run code, again with the link fix of the review of #1009 | PASS (0)                    | PASS (28/32)                        | 21/32  |
| chosen-r2 | 2026-12-04 | the same                                                                     | PASS (0)                    | PASS (28/32)                        | 21/32  |
| chosen-r3 | 2026-12-04 | the same                                                                     | PASS (0)                    | PASS (28/32)                        | 20/32  |

Failure analysis: b-029 (LnL residents only ↔ OpenLnL, 10/19) was merged in 2 runs of 3 and queued in the third, where the AI said unsure, which pass^3 counts as not merged; the 4 never merged or queued are those of "The choice" above (no event, or no time, on a side). What changed since today's step is P05-140 to P05-146.

**Set D, the plan for its one run:** the same command with `SAME_EVENT_SET=d`, after set C's held-out Judgements are saved, reusing them (no Judgement call of its own), the chosen method asked 3 times, the same table and thresholds, and the calibration sheet's answers compared with the agents' before its rates are read.

### Set D, the test run: declared before it (2026-12-04)

Written and pushed before any same-event call on set D. At this commit no method result on set D exists: there is no `set-d-*` file in `eval/results/same-event-methods/`, and no model has been asked about a set D pair.

- **Method under test:** the step as shipped in `5.0/Main` at `386996e71`, which holds #1009 (`cf16301c2`: P05-140 to P05-146 with the link-rule fix from its review). The options are `production-145`'s, run as `chosen-r1` to `chosen-r3` (`same-event-method-list.ts`):
  - candidates within a day, or within a period's days, including Drafts a Judgement read;
  - the link rule;
  - the refusing rules;
  - the title rule off;
  - the AI's choice with `INSTRUCTIONS` of `src/global-events/same-event-choice.ts`;
  - ADR 0014 as amended.

  The same-event files are the same as at `7fa7675ae`, where set B was measured; #1010 changed the Judgement's reading since then, not the step.

- **Model and route, as the server calls them:** `anthropic/claude-haiku-5.5` through OpenRouter (`MODEL_IDS.openrouter`), with structured output, at most 4,000 output tokens and 60 s per call. Temperature, top-p and seed are not sent. There is no retry, except one on 429 or 529.
- **k = 3:** `chosen-r1`, `chosen-r2` and `chosen-r3`, each asked afresh.
- **Reading:** set D asks no Judgement of its own. Each post's Judgement is the first of set C's three reads with the merged prompt (hash `240535135647`): `eval/results/collection-c-held-out/held-out-merged-k1.json` for held-out posts and `eval/results/collection-c-lab/A2-k1.json` for development posts. The rules read with today's parsers. If the step would ask a Judgement about a post that neither file holds, that post is read as if its Judgement failed, and it is listed.
- **Command,** from `main-server/`, with the OpenRouter key exported for that one command:
  `SAME_EVENT_SET=d SAME_EVENT_PROVIDER=openrouter SAME_EVENT_BUDGET=3 SAME_EVENT_METHODS=chosen-r1,chosen-r2,chosen-r3 pnpm eval:collection:same-event`. Budget USD 3.
- **Thresholds,** as proposed on 2026-12-04 for set B. They are applied unchanged and are still `proposed`:
  - wrong merges = 0 in each of the 3 runs;
  - true pairs merged or queued in all 3 runs (pass^3) ≥ 0.8 of N. With set D's 6 true pairs that is ≥ 5/6 (0.8 × 6 = 4.8).
- **A failed call** is stored as the product stores it, with or without a status: outcome `failed`, the session held for `ai_failed`. It counts as queued, not merged, as production holds it, and the number of failed calls is reported. It is not asked again. The run happens once, and no answer is replaced by asking again.
- **After the run** no rule, prompt, label, threshold or set changes, whatever the run shows. Misses and any wrong merge are reported by cause.
- **Labels:** made by agents (`labels/d.first.yaml`, `labels/d.second.yaml`, `labels/d.gold.yaml`). Two passes of three agents each agreed on all 115 pairs. No person has checked any of them. The calibration sheet `labels/d.calibration.md` is not filled in, so the comparison it was meant to give before the rates are read is not done. The figures are against agents' labels.
- **What of set D was seen while building the method:**
  - No pair or post of set D is in set B: 0 shared posts and 0 shared pairs, checked by post id.
  - No step code, test or ticket reads set D.
  - The method was settled at `47fdfb51b` (2026-12-03 23:36 KST). After that, the agent that built it wrote the calibration sheet (`e8be33cf2`, 2026-12-04 00:01 KST). Writing it showed 30 pairs' titles and links, and which of them the agents call the same event; all 6 true pairs are among those 30.
  - One product change came after the sheet: the link-rule fix from the code review (`7fa7675ae`). The body-link pairs d-001 and d-002 go through that rule.
  - These 30 pairs are reported apart as the subset "seen". The other 85, "unseen", hold no true pair. So set D measures wrong merges on unseen pairs, but recall only on pairs seen after the method was settled.

### Set D, the test run: results (2026-12-04)

The run was made once, as declared above, after `19e0b04f1` and `dc209b6d7` were pushed. Nothing was changed after it. Every answer, each pair's result and the causes are in `eval/results/same-event-methods/set-d-report.md`, with the `set-d-*` files beside it. No post lacked a saved Judgement, and no call failed. Spent: USD 0.0073, 21 calls over the 3 runs; no Judgement call.

| Kind (pass^3, 95% Wilson)             | Set D, test, all 115 | Set D, unseen 85  | Set B held-out, development (`7fa7675ae`) |
| ------------------------------------- | -------------------- | ----------------- | ----------------------------------------- |
| True pairs merged                     | 2/6 (0.10–0.70)      | none in the set   | 20/32 (0.45–0.77)                         |
| True pairs merged or queued           | 3/6 (0.19–0.81)      | none in the set   | 28/32 (0.72–0.95)                         |
| Other pairs not merged                | 109/109 (0.97–1.00)  | 85/85 (0.96–1.00) | 64/64                                     |
| Wrong merges per run (D1)             | 0, 0, 0              | 0, 0, 0           | 0, 0, 0                                   |
| Queue share of reached sessions (D4)  | 8/76 in each run     |                   | 13/84                                     |
| Calls per new post / USD per new post | 0.12 / 0.00004       |                   | 0.45 / 0.00023                            |

p and pass@3 equal pass^3 on set D: the three runs decided every pair alike.

**Against the thresholds:**

- Wrong merges = 0: **met** in all 3 runs.
- True pairs merged or queued ≥ 5/6: **not met**, 3/6 in each run.

**What the run shows:**

- On set D, the step did not take apart any pair the agents call different.
- It caught 3 of the 6 pairs the agents call the same: two merged by the AI (d-002, d-015) and one queued by the link rule (d-001, a post linking three programmes).
- The other 3 (d-017, d-032, d-036) never reached the comparison. Their causes are in the reading: a Judgement read sittings as days with no time of day, read four dates as one period, or read a day's timetable as the whole week.
- As on set B, these are misses of the reading, not of the AI's choice.

**Limits:**

- Six true pairs make an interval of 0.19–0.81, so the recall figure says little either way.
- All six true pairs were seen after the method was settled.
- The labels are agents', with no person's check.

### What a wrong merge would look like

- **Series rounds** (`another-round`, 40 pairs): SHINE AI's 5th lecture (10-23, 43-1동) taken into the 6th (10-30, 61동), or the health week's 태극권 of 11-04 into that of 11-05. Students see one date and miss the other session; the merged event keeps one post's time and place. b-086 and b-111 are exactly this, and P05-140 is what stops it for the title rule.
- **Same day, same room, different talks** (`same-time-another-event`, 28 pairs): a CTMS seminar and an OpenLnL baking class at one hour (b-027), or a 규장각 workshop and an AI connector class (b-036). One talk disappears from the map behind the other's title.
- **대면 against 비대면** (8 pairs): SHINE AI's 「데이터가 여는 생명의 지도」 posted once for the room and once for Zoom (b-119), or SNU Now 177707 (비대면) against extra.snu PGM012002382 (대면). A merge shows one way to attend; people who need the other lose its link or its room.

## 평가 A

- **고정 세트:** 규칙이 발행하지 못한 글 60건. SNU Now 35건, 비교과 25건(P05 담당 결정, 2026-10-31). 라벨 결과 행사 49건, 행사 아님 11건, **회차 85개**입니다(앱에 올려도 됨 64, 안 됨 21). 메트릭 문서의 약 70–80개보다 조금 많습니다.
- **Draft를 고른 방법:** 받은 글에 지금의 규칙을 돌렸습니다. SNU Now는 183건 중 124건, 비교과는 303건 중 267건에 발행되지 않는 회차가 있습니다. **비교과 수집기(티켓 04)가 아직 없어서** 강좌 정보 표의 회차별 기간과 장소에 같은 규칙(`readEventTime`, `namedPlace`)을 적용해 임시로 판정했습니다. 티켓 04가 다르게 읽어 세트의 글이 규칙으로 발행되면 그 글은 failure analysis에 적고, 세트는 고치지 않습니다.
- **일부러 넣은 글:** 행사가 아닌 글, 신청 기간뿐인 글, 이미지뿐인 글, 여러 회차 글, 연도 없는 날짜, 건물 번호뿐인 장소, 기간형, 다른 곳의 행사, 온라인. `set-a.yaml`의 태그는 고를 때의 예상이며 정답과 다를 수 있습니다.
- **개발 세트:** 메트릭 문서의 18건(파서 픽스처 6, 2026-10-26 조사의 SNU Now 12). 고정 세트에 들어 있지 않습니다(P05 담당 결정). 전부 SNU Now이고 규칙으로 발행되는 글도 있습니다. 조사 때의 라벨은 쓰지 않고 P05 담당이 다시 붙입니다.
- **R0:** 규칙만. 세트가 규칙으로 발행되지 못한 Draft이므로 C1의 R0은 0입니다.

## 평가 B

- **실제 겹침 쌍을 먼저 셌습니다.** 2026-10-31에 받은 글에서 **44쌍**을 찾았습니다(라벨 전 후보). 10-30에는 8쌍이었습니다. 본문 링크, 제목 유사도, 본문 날짜로 후보를 뽑아 에이전트가 원문과 대조했습니다.

  | 종류        | 쌍  | 메모                                                   |
  | ----------- | --- | ------------------------------------------------------ |
  | 본문 링크   | 3   | 177707, 178079, 177392                                 |
  | 제목이 다름 | 17  | 이 중 6쌍은 비교과 안의 LnL 학생용 ↔ 일반용            |
  | 다대일      | 24  | 건강주간 12쌍(글 2건 × 프로그램 6건)이 크게 차지합니다 |

- **크기:** 120쌍(P05 담당 결정). 고를 때의 예상은 양성 후보 44쌍과 어려운 음성 76쌍(대면/비대면 8, 다른 회차 40, 같은 시각의 다른 행사 28)입니다. 라벨 결과 **같은 행사 43쌍(35.8%)**, 보류만 보면 32/96(33.3%)으로 메트릭 문서의 30–50% 안입니다. 예상과 다르게 라벨된 쌍은 5개입니다(b-011, b-016, b-041, b-079, b-117).
- **쌍의 좌우:** `a`와 `b`의 순서는 시드로 섞었습니다. 순서로 답을 짐작할 수 없게 하기 위해서입니다.
- **쌍의 단위:** 글 ↔ 글. 한 글의 여러 회차 중 하나를 말하는 쌍은 그 회차 번호를 함께 적습니다. 회차 단위로 재는 D4는 실행기가 회차로 셉니다.
- **함정:** SNU Now 177707(비대면) ↔ 비교과 PGM012002382(대면). 보류에 있고, 진짜 쌍인 177707 ↔ PGM012002381과 178079 ↔ PGM012002382도 보류에 있습니다.
- **개발/보류:** 24쌍(20%)을 개발로 뒀습니다(P05 담당 결정, 시드 고정). 글을 공유하는 쌍을 묶어 나눴기 때문에 개발과 보류에 같은 글이 없고, 평가 A의 보류 글이나 함정과 이어진 묶음은 보류에 둡니다. 그래서 대면/비대면 8쌍은 모두 보류에 있고, 개발에는 양성 11쌍과 음성 13쌍이 있습니다. 보류로는 조정하지 않습니다.
- **R0:** 같은 시작 + 제목 유사도 규칙만.
- **비교하는 회차(P12부터):** 새 글의 회차는 운영 단계와 같은 판정 함수(`src/global-events/session-verdict.ts`)로 고릅니다. 검사를 다 통과한 회차와, `length`·`placeInLines`·`placeMatches`만 실패한 회차입니다. 뒤의 것은 ADR 0014의 조건(제목과 시작이 같음, 또는 AI의 `same`과 같은 분의 시작과 한쪽 제목이 다른 쪽을 품음)일 때만 붙고, 아니면 `place_unchecked` 등으로 보류되며, 따로 발행되지 않습니다. 앞 글에서 후보가 되는 회차는 발행될 회차뿐입니다. 운영에서도 비교만 된 회차의 Draft는 후보가 아니기 때문입니다.

## threshold

`thresholds.yaml`의 값은 메트릭 문서의 제안 값이고, P05 담당이 2026-10-31에 그대로 확정했습니다. 문서에 바닥이 없는 D2–D6은 바닥을 만들지 않았습니다. D3·D4는 값이 하나라 목표로, D5는 진단용으로, D6은 바닥 대신 진단용과 목표 0.50으로 뒀습니다. 바닥을 못 넘으면 그 지표의 개선을 주장하지 않고 failure analysis에 원인을 적으며, C2·C3·D1의 바닥을 못 넘으면 운영에서 자동 발행을 끕니다.

## 정답의 출처

평가 A·B의 정답은 사람이 원문을 읽고 붙입니다. 모델이 초안을 쓰지 않습니다. 초안을 쓰는 모델이 Judgement와 같은 실수를 할 수 있기 때문입니다. **예외가 하나 있습니다:** a-039의 담당자 칸은 P05 담당의 요청으로 Claude(Opus 5.5)가 저장본을 읽고 채웠고, P05 담당이 합의에서 그 값을 확정했습니다.

- **라벨러:** P05 담당 `Jaehyun0320`, 두 번째 라벨러 `TaeHyun79`
- **라벨 날짜:** 2026-10-31
- **방법:** 문제지 페이지에 글을 띄워 답을 받고, 저장된 답을 그대로 라벨 파일에 옮겼습니다(`collection-set-tools/label-data.mjs`, `fill-labels.mjs`). 두 번째 라벨러의 문제지는 담당자 답이 없는 별도 페이지입니다.
- **겹침:** 평가 A 15건(보류), 평가 B 어려운 음성 30쌍(보류). 라벨러 파일에는 고른 이유가 없습니다.
- **합의 절차:** 어긋난 항목을 두 사람이 정했고 아래에 적었습니다. `labels/*.owner.yaml`과 `labels/*.second.yaml`은 원본이라 고치지 않습니다.

라벨 기준은 문제를 풀면서 P05 담당이 일부 정했습니다. 온라인 회차, 포스터에만 있는 시각, 시각 없이 날짜만 있는 회차, Place 목록에 없는 장소, 참여자 모집 글입니다. 기준은 `labels/GUIDE.md`에 있습니다. 시각 칸의 페이지 버그로 시각이 날짜만 저장된 답이 있을 수 있어, 페이지를 고친 뒤 P05 담당이 다시 확인했습니다.

### 일치도

원본 두 파일로 계산했습니다(`pnpm eval:collection:status`). A의 n은 글 또는 회차 수입니다. 괄호는 a-039를 뺀 값입니다. a-039의 담당자 답은 사람이 쓴 답이 아니기 때문입니다.

| 라벨           | n       | p_o           | κ             | 양성 일치 | 음성 일치     |
| -------------- | ------- | ------------- | ------------- | --------- | ------------- |
| A: 행사 여부   | 15 (14) | 1.000 (1.000) | 1.000 (1.000) | 1.000     | 1.000         |
| A: 시작        | 27 (26) | 0.963 (1.000) | 0.962 (1.000) |           |               |
| A: 끝          | 27 (26) | 0.926 (0.962) | 0.923 (0.960) |           |               |
| A: 장소        | 27 (26) | 1.000 (1.000) | 1.000 (1.000) |           |               |
| A: 기간형 여부 | 27 (26) | 0.815 (0.846) | 0.000 (0.000) | 0.000     | 0.898 (0.917) |
| A: 발행 가능   | 27 (26) | 1.000 (1.000) | 1.000 (1.000) | 1.000     | 1.000         |
| B: 같은 행사   | 30      | 0.933         | 0.000         | 0.000     | 0.966         |

기간형 여부와 B의 κ가 0인 것은 담당자가 그 칸에서 "예"를 한 번도 고르지 않아서입니다. 한쪽 답이 드물면 κ가 낮게 나오므로(메트릭 2절 B) 일치율과 음성 일치를 함께 읽습니다.

### 어긋난 항목과 합의

5건 모두 두 사람이 담당자 값으로 정했습니다(2026-10-31). 그래서 gold는 담당자 원본과 값이 같습니다.

| 항목            | 칸               | 담당자                       | 두 번째                      | 정한 값과 이유                                                                                                |
| --------------- | ---------------- | ---------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------- |
| a-005 (1–4회차) | 기간형 여부      | 아니요                       | 예                           | 아니요. 날짜별로 회차를 나눴으니 각 회차는 아무 날이나 가는 행사가 아닙니다                                   |
| a-015 (2회차)   | 끝               | 21:00                        | 22:00                        | 21:00. 강좌 표는 22:00이지만 본문이 19:00-21:00이고 제목이 4시간(2시간 × 2회)입니다. 원문끼리 다른 사례입니다 |
| a-039 (1회차)   | 시작, 끝, 기간형 | 글에 없음, 글에 없음, 아니요 | 11-05 00:00, 11-27 00:00, 예 | 담당자 값. 표의 값은 운영 기간이고 최종 일정은 협의로 정합니다                                                |
| b-019           | 같은 행사        | 아니요                       | 예                           | 아니요. 5회차는 10-23, 6회차는 10-30입니다                                                                    |
| b-111           | 같은 행사        | 아니요                       | 예                           | 아니요. 같은 프로그램의 다른 날(11-04, 11-05)입니다                                                           |

## C0

- 태그: `eval-freeze-iter3-collection`
- 커밋: `e53fe85b1d3d61b40be0b394f7c44f8625532d38` (#136의 머지 커밋)

채팅 쪽 평가 C·D의 C0는 `eval-freeze-iter3-chat`입니다(`main-server/eval/p5/README.md`).
