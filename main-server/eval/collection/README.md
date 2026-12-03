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
| `set-c.yaml`                                  | Set C: 200 posts drawn at random (see below)        |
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

A second set for the whole collection step, the rules and the AI together, reported per Source and combined. Unlike set A it is drawn at random, whatever the rules read of a post. It has no labels yet and has never been run with a model. The scripts are in `.scratch/iteration-3/P05-join-or-recruit/collection-set-tools/set-c/`.

- **Listed:** SNU Now: every post the site's default list (`/snunow/events?page=N`, newest first, no filter) showed above the old sets' newest post, `bbsidx` 178455–180512: 243 posts, pages 1–22. extra.snu: the default list (pages 1–3, 28 programmes) and the closed list (`applyChkCdSh=0003`, pages 1–30, 360 programmes), 388 in all, of which 110 were already in `posts.yaml`. Only 48 programmes are newer than the old sets' newest (`PGM012002415`), so the closed list is taken as a fixed page range.
- **Drawn:** seed 20261203 (mulberry32, Fisher–Yates over the keys sorted; SNU Now first, then extra.snu from the same stream). SNU Now takes the first 100 of its order; extra.snu was fetched in its order until 100 programmes were saved. None redirected to a sign-in, so the first 100 were saved and none skipped (0%).
- **Fetched:** 2026-12-03 17:58–18:17 (KST), one request at a time, two seconds apart; SNU Now by plain requests, extra.snu in a browser as its collector opens pages. The firewall and the waiting room held nothing. Saved as the earlier posts are: the anonymous `OWASP_CSRFTOKEN` is `REMOVED`, the rest as received. The records follow the earlier ones in `posts.yaml`, which are unchanged.
- **The rules alone** (labelled Places as the place list, no model), when drawn:

  | Source    | Posts | Every session published | At least one not | Unreadable | Sessions (published) |
  | --------- | ----- | ----------------------- | ---------------- | ---------- | -------------------- |
  | SNU Now   | 100   | 40                      | 60               | 0          | 100 (40)             |
  | extra.snu | 100   | 5                       | 95               | 0          | 159 (26)             |
  | Both      | 200   | 45                      | 155              | 0          | 259 (66)             |

- **Why the rules leave a session unpublished**, by the first check it fails (`isReadByRules`: a time read from the body, with a time of day, and a place that names a Place). The kinds of place were set by hand from the place lines (`set-c/reasons.py`):

  | First failing check                              | SNU Now | extra.snu |
  | ------------------------------------------------ | ------- | --------- |
  | No time read at all                              | 0       | 4         |
  | Time read from the header only                   | 27      | —         |
  | A day without a time of day                      | 11      | 0         |
  | Over a day, or no end                            | —       | 60        |
  | Time fine, place names no Place                  | 22      | 69        |
  | — online                                         | 2       | 8         |
  | — off campus                                     | 2       | 4         |
  | — a campus place the list lacks                  | 0       | 3         |
  | — a Place written oddly: a building number alone | 1       | 40        |
  | — a Place written oddly: otherwise               | 11      | 12        |
  | — no place given (or "추후 공지")                | 6       | 2         |
  | Other                                            | 0       | 0         |
  | Unpublished sessions                             | 60      | 133       |

  "A building number alone" is a Place's number with no 서울대 (`906동 3층 세미나실`), which the rule refuses on purpose. "Otherwise" is a Place with other words around it (`SNU Commons 학생회관 2층 라운지`, `국제처 1층 라운지(152동, CJ International Center)`, `서울대학교 콘서트홀`). The off-campus ones include `의학연구원` on the Yeongeon campus. `—`: extra.snu reads no time from a header, and an SNU Now post gets no over-a-day check.

- **SNU Now posts with several sittings and one session:** one post has more than one line labelled with 일시, 일정, 일자 or 날짜 (not an application period): 178760, three programmes on three `교육일자` lines. Three more name several sittings on one line: 178496 (two dates), 178556 and 179330 (weekly). A `시간:` line under an `일시:` line, as in the 「정책&지식」 forum posts, is one sitting and is not counted.
- **The scorer** (`score-c.ts`, run by `pnpm eval:collection:c` from main-server, no model). A period with known weekdays becomes one sitting per day, less the days it leaves out; one whose weekdays are unknown stays one span. Whether a gold sitting may be published is computed under two policies side by side: `time-and-place` (today's: a time of day and one Place; a span needs its first and last day) and `day-alone` (a day alone also). A published session is right for a sitting that may be published when it is on that day (within a span), at the same Place and the same minute, or with no time of day of its own when the sitting has none; each sitting is right for one session at most. Wilson 95% intervals. The run with a Judgement is not written yet; it will add the AI's sessions to the rules' as the collection does. Unit tests: `test/eval-collection-score-c.unit.test.ts`.
- **r0, the rules alone, on all 200** (2026-12-03, gold with the posters):

  | Policy         | Source    | Published right            | Found                       | Missed | Wrongly published | Events found (recall)       |
  | -------------- | --------- | -------------------------- | --------------------------- | ------ | ----------------- | --------------------------- |
  | time-and-place | SNU Now   | 34/40 = 0.850 [0.71, 0.93] | 34/93 = 0.366 [0.27, 0.47]  | 59     | 6                 | 39/94 = 0.415 [0.32, 0.52]  |
  | time-and-place | extra.snu | 9/26 = 0.346 [0.19, 0.54]  | 9/115 = 0.078 [0.04, 0.14]  | 106    | 17                | 4/88 = 0.045 [0.02, 0.11]   |
  | time-and-place | Both      | 43/66 = 0.652 [0.53, 0.76] | 43/208 = 0.207 [0.16, 0.27] | 165    | 23                | 43/182 = 0.236 [0.18, 0.30] |
  | day-alone      | Both      | 43/66 = 0.652 [0.53, 0.76] | 43/213 = 0.202 [0.15, 0.26] | 170    | 23                | 43/182 = 0.236 [0.18, 0.30] |

  Of the 23 wrongly published, 16 are one programme, c-167, whose meetings are only for a selected volunteer team (no event by the rules of the labels); the rest are a time or a Place the rules read differently from the gold. Events precision is 43/46 = 0.935 [0.82, 0.98].

- **Thresholds:** `thresholds-c.yaml` is a draft. Every value is `proposed`, with its reasoning, for the user to rule on before any model runs on the held-out part.
- **Set D, same-event pairs from set C** (`set-d.yaml`, 2026-12-03): 115 pairs of posts that announce an event, drawn from fixed pools with the seed 20261203 (`set-c/pairs.mjs`): every pair linked by a body link (2), every pair with a sitting on the same day at the same Place (35), every same-day pair with similar titles (title-bigram Dice ≥ 0.3; 3 more), then series rounds that look alike on other days (35), same-day pairs across Sources (25) and within one Source (15). Labelled as set C is, by agents: `labels/d.first.yaml`, `labels/d.second.yaml` (each pass three agents over about 38 pairs, quoting the evidence), and `labels/d.gold.yaml`. The passes agree on all 115 (κ 1.000), so no third reading was needed. **Only 6 pairs are the same event** (5%): the two body links (178760 → `PGM012002417`, 178520 → `PGM012002409`), two LnL student-only ↔ OpenLnL classes at the same time and room, the 9/18 corner within the Major Universe week, and an OpenLnL 9/14 talk posted twice. Set C, a random draw of 200 posts from two Sources over three months, holds too few true pairs to measure the same-event step on its own. More can come from production's stored `snu_events` posts against the extra.snu programmes of the same weeks (the body links and the shared titles of a week), and set B's 43 true pairs remain; nothing was fetched for this yet.
- **Experiments on how to use the AI** (2026-12-03, development part only, 60 posts; `c-experiments.run.ts`, `pnpm eval:collection:c-experiments`). Every answer is in `eval/results/collection-c-experiments/` (`base.json` Haiku 5.5, `up.json` and `up-posters.json` Sonnet 5.5, `results.json` the published sessions and scores), and a rerun reads them back with no call. Through OpenRouter, the production path. **Spent: USD 0.58 of the USD 10 cap.** No production code was changed: each variant is played in the run. Set A was not used: its labels have the old shape, which this scorer does not read. Today's publish policy; 62 sittings may be published (67 when a day alone may be):

  | Variant                                      | Published right    | Found              | Wrong | Events found | Found SNU Now · extra.snu | Found, day-alone | Cost (60 posts) | Median per call |
  | -------------------------------------------- | ------------------ | ------------------ | ----- | ------------ | ------------------------- | ---------------- | --------------- | --------------- |
  | r0 rules alone                               | 9/11 [0.52, 0.95]  | 9/62 [0.08, 0.25]  | 2     | 11/54        | 9/27 · 0/35               | 9/67             | USD 0.000       | —               |
  | (a) today: rules, Judgement where rules miss | 32/37 [0.72, 0.94] | 32/62 [0.39, 0.64] | 5     | 27/54        | 18/27 · 14/35             | 33/67            | USD 0.029       | 4.2 s           |
  | (b) Judgement on every post                  | 32/36 [0.75, 0.96] | 32/62 [0.39, 0.64] | 4     | 26/54        | 18/27 · 14/35             | 33/67            | USD 0.034       | 3.8 s           |
  | (c) (b), the rules kept where it misses      | 32/37 [0.72, 0.94] | 32/62 [0.39, 0.64] | 5     | 27/54        | 18/27 · 14/35             | 33/67            | USD 0.034       | 3.8 s           |
  | (d) bare building number on Gwanak, no AI    | 23/25 [0.75, 0.98] | 23/62 [0.26, 0.50] | 2     | 18/54        | 10/27 · 13/35             | 23/67            | USD 0.000       | —               |
  | (e) (c) on Sonnet 5.5, posters given         | 37/42 [0.75, 0.95] | 37/62 [0.47, 0.71] | 5     | 29/54        | 18/27 · 19/35             | 37/67            | USD 0.541       | 3.8 s           |
  | (f) (d), then the Judgement where it misses  | 32/37 [0.72, 0.94] | 32/62 [0.39, 0.64] | 5     | 27/54        | 18/27 · 14/35             | 33/67            | USD 0.025       | 4.1 s           |

  **Every wrongly published session**, and why the checks let it by:
  - c-024, 11-20 14:00 at 500동 (r0, a, c, d, e, f): the 일시 line says 14:00; the gold takes registration, 13:30, as the start (guide rule 5). A labelling convention more than a fault.
  - c-068, 12-09 16:00 at `6 인문관5` (all): "인문관 6동" is read by its number; the gold was ruled by name, `7 인문관6`. Ambiguous in the post itself.
  - c-111, 09-16 over a period at 906동 (a, b, c): the Judgement took extra.snu's placeholder row "2026.09.16. 00:00 ~ 2026.10.28. 00:00" as `overPeriod: true`, and the checks let a period by without a time of day, so a weekly class of six dates would be published as one long period. **A real fault** of the checks for extra.snu.
  - c-180, 09-15 and 09-16 18:30 at 종합운동장 (a, b, c, e): 스누런 recruits selected runners; the Judgement reads their practice as events, and no check can tell a sitting only for selected members. The two labelling passes disagreed on this post too.
  - c-196, 06-22 at `71 체육관` (e only): a summer badminton programme whose table gives only a span and the generic "체육관"; Sonnet gave its first day as a sitting.

- **What the experiments say** (60 posts: the intervals are wide, and a difference of a few sessions is within them; the labels are agents', unchecked):
  - The Judgement more than triples what is found over the rules (9 → 32 of 62) for USD 0.03 per 60 posts. Asking it on every post (b, c) finds nothing more than asking only where the rules miss (a): the posts whose first 일시 line the rules read hold no further sittings in this part.
  - The model one tier up (e) finds 5 more sittings, all of extra.snu, with the same wrong ones, for 16 times the cost (USD 0.009 a post). Only 5 development posts have posters, and one of those calls failed (the provider refused an image of 5.6 MB), so the posters' share cannot be told here.
  - The bare-number place rule (d) is right 23 of 25 times with no call, and its two wrong ones are the two disputable labels above. Put before the Judgement (f), it changes no score and saves 15% of the calls: the Judgement already reads those places on Gwanak.
  - The day-alone policy adds one sitting found (c-111's days), not worth publishing 00:00 cards for.
- **Why (a) missed 30 of the 62 sittings**, by first cause, from the saved answers (`set-c/missed.run.ts`; no call). The model never left a sitting out: every miss is a sitting it reported, or one it was not asked about.

  | First cause                                                                               | Sittings | Examples     | A code change could remove it                                                      |
  | ----------------------------------------------------------------------------------------- | -------- | ------------ | ---------------------------------------------------------------------------------- |
  | Place wording not matched to a Place (`placeMatches`)                                     | 9        | c-160, c-104 | Yes: "학생회관 5층 …" without 서울대, "대면 · 61동 320호", "서울대학교 중앙도서관" |
  | Check refused: a weekly date the post does not write (`dateAgrees`, then `length`)        | 6        | c-113        | Yes: accept the days a "매주 목" line with its span gives                          |
  | Period expansion mismatch: one period reported, the gold has a sitting a day              | 5        | c-137        | In the scorer: match a period to the gold days it covers                           |
  | Check refused: an end written "1시경" (`timesConsistent`; c-091 also `dateAgrees`)        | 3        | c-048, c-096 | Yes: keep the start and drop an approximate end                                    |
  | Time or place only in the poster                                                          | 2        | c-004, c-011 | Only with the posters given to the model, which the checks then refuse to quote    |
  | Not asked: the rules read one sitting of several (`readByRules` on the post's only Draft) | 2        | c-075        | Yes: ask when the text names more days than the rules read                         |
  | Check refused: the application-period guard (`notApplicationPeriod`)                      | 1        | c-116        | Worth a look: the guard tripped on a sitting                                       |
  | Label doubt                                                                               | 2        | c-024, c-068 | No: 13:30 registration vs 14:00 start; "인문관 6동" by number or name              |
  | The model did not report the sitting                                                      | 0        |              |                                                                                    |

  So 21 of the 30 (place matching, weekly dates, approximate ends, unasked posts, the guard) are for the checks and the rules, not the model; 5 are the scorer's; 2 are posters; 2 are labels.

- **Recommendation, a note for the user** (nothing changed): keep today's shape, (a), on Haiku 5.5, and (1) fix the checks so that an extra.snu row whose times are both 00:00 and that spans several days is not accepted as `overPeriod` (the c-111 fault: in `src/global-events/judgement-checks.ts`, treat such a period like a day alone unless the post calls it an exhibition or an open period); (2) give the rules the Source's campus default (`namedPlace(session.place, places, POST_SOURCES[source].campusDefault)` where `isReadByRules` is decided in `collected-posts.service.ts`), which publishes the same sessions without a call; (3) try Sonnet 5.5 for extra.snu only, as a setting, on the held-out part once the thresholds are ruled. A prompt variant for members-only recruiting (c-180) is the next experiment worth running.
- **Across Sources:** two SNU Now posts link to a programme in the set: 178760 → `PGM012002417` and 178520 → `PGM012002409`. Several programmes are rounds of one series (힐링요가, OpenLnL, Field Connection, SNU AI.MED Talks), each its own programme.
- **Parts** (2026-12-03, before any model call on set C): 60 posts for development, 30 of each Source, and 140 held out, drawn with the seed 20261203 (`set-c/split.mjs`) and written as `part` in `set-c.yaml`. Experiments run on the development part only, with set A as more development data. **No evaluated model reads the held-out part until the user has ruled on `thresholds-c.yaml` and says to run it.**
- **Labels, made by agents, not by people** (2026-12-03). No person has checked them yet. Two passes of Claude agents (Opus 5.5), eight agents each over 25 posts, read the same plain-text packet of each post without seeing the other pass: `labels/c.first.yaml` (`claude-agent-1`) and `labels/c.second.yaml` (`claude-agent-2`), never edited afterwards. A third agent re-read the 9 items where they differ. The rules are in `labels/GUIDE.md`, "Set C". The shape is `labelsCSchema`: sessions within one day, periods over many days, `online`, `irregular`, and the quoted `evidence` of every time and place; it has no `mayPublish` and no `overPeriod`, which the scoring computes.
- **Posters.** The text passes read no images, and 18 items said `poster: unread` (c-105's days were also only in an image). Their 25 poster images, only those the saved pages reference, were fetched on 2026-12-03 one at a time, two seconds apart (SNU Now's attachments need the post as referer; extra.snu's in the browser after its page), into `posters/` (18 MB) with `posters.yaml`. Two agents read them separately, each completing its own pass's items: `labels/c.first.posters.yaml` and `labels/c.second.posters.yaml`. They agree on every time, place and sitting, so no third reading was needed. The posters filled times or places in 12 items; 6 add nothing the text lacks.
- **The gold file**, `labels/c.gold.yaml`: an item both passes agree on is the first pass's (`settledBy: agreement`, 189), the third reading's where they differ (`third-reading`, 9), the poster reading where there is one, and two items `ruled` by a rule given for them: c-068's "인문관 6동" takes the row whose name matches, `7 인문관6` (by its number it would be `6 인문관5`); c-137 is the exhibition week 9/14–9/18 09:00–18:00 its body describes, though its title and poster name only that page's 9/18 corner. 2 items are `needsHuman`: c-191 (the body says 10/21, the title and table 10/28) and c-199 (a sitting only for selected people on a page that is not a recruiting notice). 8 items are `irregular`.
- **Agreement of the two passes** (sessions and periods compared by position where both passes have as many). Both passes are the same model with the same brief, so this agreement says less than two people's would:

  | Field              | Compared | Agreement       |
  | ------------------ | -------- | --------------- |
  | announcesEvent     | 200      | 0.985 (κ 0.906) |
  | number of sessions | 200      | 0.970           |
  | number of periods  | 200      | 0.980           |
  | session start      | 216      | 0.986           |
  | session end        | 216      | 0.995           |
  | session place      | 216      | 0.991           |
  | session online     | 216      | 0.995           |
  | period weekdays    | 23       | 1.000           |
  | irregular          | 200      | 0.985           |

- **What the gold file holds:** 182 posts announce an event (SNU Now 94, extra.snu 88), 18 do not. 241 sessions (107 and 134), 13 of them hybrid and 44 online, 5 without a time of day. 23 periods (5 and 18): weekdays `unknown` 12, `all` 5, a list 6.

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
