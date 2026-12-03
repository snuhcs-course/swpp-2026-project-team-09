# Set C: a random set for the whole collection step

Set C measures the collection step as a whole, the rules and the AI together, on posts drawn at random from both Sources, whatever the rules read of them. It is reported per Source and combined. Set A, the hand-picked set of posts the rules could not publish, and set B stay as they are; their record is `README.md`.

**The labels are made by agents, not by people, and no person has checked them yet.** The thresholds in `thresholds-c.yaml` are a draft: the user rules on them before any model runs on the held-out part.

## The posts

- **Listed:** SNU Now: every post the site's default list (`/snunow/events?page=N`, newest first, no filter) showed above the old sets' newest post, `bbsidx` 178455–180512: 243 posts, pages 1–22. extra.snu: the default list (pages 1–3, 28 programmes) and the closed list (`applyChkCdSh=0003`, pages 1–30, 360 programmes), 388 in all, of which 110 were already in `posts.yaml`. Only 48 programmes are newer than the old sets' newest (`PGM012002415`), so the closed list is taken as a fixed page range.
- **Drawn:** seed 20261203 (mulberry32, Fisher–Yates over the keys sorted; SNU Now first, then extra.snu from the same stream). SNU Now takes the first 100 of its order; extra.snu was fetched in its order until 100 programmes were saved. None redirected to a sign-in, so the first 100 were saved and none skipped (0%).
- **Fetched:** 2026-12-03 17:58–18:17 (KST), one request at a time, two seconds apart; SNU Now by plain requests, extra.snu in a browser as its collector opens pages. The firewall and the waiting room held nothing. Saved as the earlier posts are: the anonymous `OWASP_CSRFTOKEN` is `REMOVED`, the rest as received. The records follow the earlier ones in `posts.yaml`, which are unchanged.
- **Parts** (2026-12-03, before any model call on set C): 60 posts for development, 30 of each Source, and 140 held out, drawn with the seed 20261203 (`set-c/split.mjs`) and written as `part` in `set-c.yaml`. Experiments run on the development part only, with set A as more development data. **No evaluated model reads the held-out part until the user has ruled on `thresholds-c.yaml` and says to run it.**
- **Across Sources:** two SNU Now posts link to a programme in the set: 178760 → `PGM012002417` and 178520 → `PGM012002409`. Several programmes are rounds of one series (힐링요가, OpenLnL, Field Connection, SNU AI.MED Talks), each its own programme.

## Labels

- **Labels, made by agents, not by people** (2026-12-03). No person has checked them yet. Two passes of Claude agents (Opus 5.5), eight agents each over 25 posts, read the same plain-text packet of each post without seeing the other pass: `labels/c.first.yaml` (`claude-agent-1`) and `labels/c.second.yaml` (`claude-agent-2`), never edited afterwards. A third agent re-read the 9 items where they differ. The rules are in `labels/GUIDE.md`, "Set C". The shape is `labelsCSchema`: sessions within one day, periods over many days, `online`, `irregular`, and the quoted `evidence` of every time and place; it has no `mayPublish` and no `overPeriod`, which the scoring computes.
- **Posters.** The text passes read no images, and 18 items said `poster: unread` (c-105's days were also only in an image). Their 25 poster images, only those the saved pages reference, were fetched on 2026-12-03 one at a time, two seconds apart (SNU Now's attachments need the post as referer; extra.snu's in the browser after its page), into `posters/` (18 MB) with `posters.yaml`. Two agents read them separately, each completing its own pass's items: `labels/c.first.posters.yaml` and `labels/c.second.posters.yaml`. They agree on every time, place and sitting, so no third reading was needed. The posters filled times or places in 12 items; 6 add nothing the text lacks.
- **Names** (2026-12-03). Each session and period has `name`: the sitting's own name as the post writes it (a talk title, a programme, a class), or null. The app computes each sitting's title from it, by the rule the user confirmed on 2026-12-03: one event from a post is the post's title; a sitting with its own name "title · name"; a sitting without a name, and every day a period expands to, "title (n회차)", numbered by date within the post; the days of a named period "title · name (n회차)". Labelled by the same process: two agents each over the 182 posts that had a sitting before the ruling below, in four batches (`labels/c.first.names.yaml`, `labels/c.second.names.yaml`); they agree on 237 of 264 rows (0.898), mostly differing on whether one talk of a numbered series has a name; a third agent settled the 26 posts that differ. 78 rows have a name.
- **The gold file**, `labels/c.gold.yaml`: an item both passes agree on is the first pass's (`settledBy: agreement`, 177), the third reading's where they differ (`third-reading`, 9), the poster reading where there is one, 13 changed by the user's rulings below (`ruling-2026-12-03`), and two items `ruled` by a rule given for them: c-068's "인문관 6동" takes the row whose name matches, `7 인문관6` (by its number it would be `6 인문관5`); c-137 is the exhibition week 9/14–9/18 09:00–18:00 its body describes, though its title and poster name only that page's 9/18 corner. 1 item is `needsHuman`: c-191 (the body says 10/21, the title and table 10/28); c-199 was settled by the ruling below. 8 items are `irregular`.
- **The user's rulings of 2026-12-03.** (1) A post announces an event only when it (text or poster) gives at least one day people gather; a span alone is no evidence of an event ("동아리 활동이지 행사라는 근거는 없잖아"). Applied mechanically to the gold file: the 12 items whose only content was a period with unknown open days became `announcesEvent: false`, their span kept in the note (`settledBy: ruling-2026-12-03`); no item had such a period beside real sittings. They are summer LnL clubs and classes (c-125, c-126, c-128, c-134, c-140, c-141, c-169, c-182, c-195, c-196, c-198) and **c-100, the library's small exhibition (12/4–12/19), whose open days the post does not give**: the rule as written takes it too. The first files are unchanged. (2) A time or place found only in a poster is publishable truth, as the gold already has it; the product is to get a path that reads posters.
- **`isEvent`** (2026-12-03). The field was first labelled as `announcesEvent`, the Judgement's name. It was renamed `isEvent` in every set C label file by one mechanical commit that changes the key and nothing else, the frozen pass files included; sets A and B keep their name. The system's answer still says `announcesEvent`, which the scorer reads as `isEvent`. The criterion agreed with the user is in `labels/GUIDE.md`: no sign-up needed, or a sign-up anyone may make (first come included), is an event; chosen after an interview or review, a gathering only for those already chosen, or no day people gather is not. Nine gold items labelled events before it may fall under "chosen" (c-107, c-110, c-124, c-157, c-159, c-160, c-172, c-190, c-197): not changed, for the user to rule on. `weekdays: unknown` is gone from the gold shape: the pass files still hold it, as they were labelled.
- **What is an event, by the app's purpose** (the user's rulings of 2026-12-03): a set time and place on campus that people could go to together. An open recruiting talk or job fair (채용설명회, 런치설명회) is an event; a contest's open briefing is, the contest is not; an open briefing inside a recruiting notice is, and only that sitting counts; a sitting only for participants already chosen is not; a volunteering day anyone may sign up for is, and its off-campus place keeps it unpublished (`place: none` with `placeText`). The gold already followed these except c-199, the Field Trip's pre-session for the chosen: now no event, no longer `needsHuman` (`settledBy: ruling-2026-12-03`).
- **Agreement of the two passes** (sessions and periods compared by position where both passes have as many). Both passes are the same model with the same brief, so this agreement says less than two people's would:

  | Field              | Compared | Agreement       |
  | ------------------ | -------- | --------------- |
  | isEvent            | 200      | 0.985 (κ 0.906) |
  | number of sessions | 200      | 0.970           |
  | number of periods  | 200      | 0.980           |
  | session start      | 216      | 0.986           |
  | session end        | 216      | 0.995           |
  | session place      | 216      | 0.991           |
  | session online     | 216      | 0.995           |
  | period weekdays    | 23       | 1.000           |
  | irregular          | 200      | 0.985           |

- **What the gold file holds:** 169 posts are events (SNU Now 93, extra.snu 76), 31 are not. 240 sessions (107 and 133), 13 of them hybrid and 44 online, 5 without a time of day. 11 periods (4 and 7): weekdays `all` 5, a list 6; none `unknown` since the ruling.

## The scorer

`score-c.ts` (with `c-sittings.ts` for the gold side and `c-tables.ts`), run by `pnpm eval:collection:c` from main-server with no model; unit tests in `test/eval-collection-score-c.unit.test.ts`. It follows the user's decisions of 2026-12-03:

- **Sittings.** A period is one event per open day: its weekdays, less the days it leaves out. A system's sitting over several days is likewise one per day.
- **Titles** are computed from the facts on both sides, as above, from the post's own title (the worker's "(n회차)" on each session of an extra.snu post is taken off; 14 gold titles that carried it from the packets were corrected on 2026-12-03, `set-c/own-titles.mjs`). The systems have no names yet, so a named sitting among several is never titled right until they do.
- **Publication** is computed, not labelled, under two policies side by side: `time-and-place` (today's: a time of day and one Place) and `day-alone` (a day alone also). A sitting with no Place on the map is never published.
- **Three steps**, per Source and combined, with Wilson 95% intervals:
  - ① Is it an event, per post: found, missed, wrongly taken, rightly left. The rules take a post when they publish a sitting of it; a Judgement says so itself.
  - ② The sittings of the posts that announce an event: found (a system sitting on the day), then among those found start, end, place and title each right; invented sittings (on no gold day, or of a post that announces nothing; reported, published or not); and the posts with every sitting right.
  - ③ What the app publishes: right (same day, same Place, same minute or no time when the sitting has none), missed, wrongly published; and, as a line under the table, the wrongly published sittings whose gold sitting that day is off the Gwanak campus, where the post's place is read by the product's own `isElsewhere` (other campuses, hospitals, schools, other districts and street addresses; it does not know names such as 서울시청 or 영등포공원).

### r0, the rules alone, all 200 posts, today's policy

**① Is it an event (per post)**

|           | Found | Missed | Wrongly taken | Rightly left | Recall              | Precision          |
| --------- | ----- | ------ | ------------- | ------------ | ------------------- | ------------------ |
| SNU Now   | 39    | 54     | 1             | 6            | 39/93 [0.32, 0.52]  | 39/40 [0.87, 1.00] |
| extra.snu | 4     | 72     | 2             | 22           | 4/76 [0.02, 0.13]   | 4/6 [0.30, 0.90]   |
| Both      | 43    | 126    | 3             | 28           | 43/169 [0.19, 0.33] | 43/46 [0.82, 0.98] |

**② The sittings (of the posts that announce an event; start, end, place and title among those found)**

|           | Found               | Start right        | End right          | Place right        | Title right        | Invented | Posts with every sitting right |
| --------- | ------------------- | ------------------ | ------------------ | ------------------ | ------------------ | -------- | ------------------------------ |
| SNU Now   | 38/120 [0.24, 0.40] | 35/38 [0.79, 0.97] | 38/38 [0.91, 1.00] | 36/38 [0.83, 0.99] | 37/38 [0.87, 1.00] | 2        | 33/93 [0.27, 0.46]             |
| extra.snu | 9/175 [0.03, 0.09]  | 9/9 [0.70, 1.00]   | 9/9 [0.70, 1.00]   | 9/9 [0.70, 1.00]   | 9/9 [0.70, 1.00]   | 17       | 4/76 [0.02, 0.13]              |
| Both      | 47/295 [0.12, 0.21] | 44/47 [0.83, 0.98] | 47/47 [0.92, 1.00] | 45/47 [0.86, 0.99] | 46/47 [0.89, 1.00] | 19       | 37/169 [0.16, 0.29]            |

**③ What the app publishes**

|           | Published right    | Found               | Missed | Wrongly published |
| --------- | ------------------ | ------------------- | ------ | ----------------- |
| SNU Now   | 34/40 [0.71, 0.93] | 34/92 [0.28, 0.47]  | 58     | 6                 |
| extra.snu | 9/26 [0.19, 0.54]  | 9/114 [0.04, 0.14]  | 105    | 17                |
| Both      | 43/66 [0.53, 0.76] | 43/206 [0.16, 0.27] | 163    | 23                |

Off Gwanak among the wrongly published, SNU Now: 0
Off Gwanak among the wrongly published, extra.snu: 0
Off Gwanak among the wrongly published, Both: 0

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

## Thresholds

`thresholds-c.yaml` is a draft. Every value is `proposed`, with its reasoning, for the user to rule on before any model runs on the held-out part.

## Experiments on how to use the AI

(2026-12-03, development part only, 60 posts; `c-experiments.run.ts`, `pnpm eval:collection:c-experiments`). Every answer is in `eval/results/collection-c-experiments/` (`base.json` Haiku 5.5, `up.json` and `up-posters.json` Sonnet 5.5, `results.json` every post's reading and its scores, `results.md` the tables), and a rerun reads them back with no call. Through OpenRouter, the production path. **Spent: USD 0.58 of the USD 10 cap.** No production code was changed: each variant is played in the run. Set A was not used: its labels have the old shape, which this scorer does not read.

Variants: r0 the rules alone; (a) today: the rules, the Judgement only for a post with a session they did not read; (b) the Judgement on every post, its sessions in place of the rules'; (c) as (b), the rules' session kept on a day it does not cover; (d) the rules with a bare building number read on Gwanak, no AI; (e) as (c) on Sonnet 5.5 with the posters; (f) (d), then the Judgement where it misses. Scored again with the three steps on 2026-12-03 from the saved answers, with no call. Cost for the 60 posts: (a) USD 0.029, (b) and (c) 0.034, (e) 0.541, (f) 0.025; median 4 s a call.

### Both Sources, today's policy

**① Is it an event (per post)**

|     | Found | Missed | Wrongly taken | Rightly left | Recall             | Precision          |
| --- | ----- | ------ | ------------- | ------------ | ------------------ | ------------------ |
| r0  | 11    | 38     | 0             | 11           | 11/49 [0.13, 0.36] | 11/11 [0.74, 1.00] |
| a   | 49    | 0      | 5             | 6            | 49/49 [0.93, 1.00] | 49/54 [0.80, 0.96] |
| b   | 49    | 0      | 5             | 6            | 49/49 [0.93, 1.00] | 49/54 [0.80, 0.96] |
| c   | 49    | 0      | 5             | 6            | 49/49 [0.93, 1.00] | 49/54 [0.80, 0.96] |
| d   | 18    | 31     | 0             | 11           | 18/49 [0.25, 0.51] | 18/18 [0.82, 1.00] |
| e   | 48    | 1      | 7             | 4            | 48/49 [0.89, 1.00] | 48/55 [0.76, 0.94] |
| f   | 49    | 0      | 5             | 6            | 49/49 [0.93, 1.00] | 49/54 [0.80, 0.96] |

**② The sittings (of the posts that announce an event; start, end, place and title among those found)**

|     | Found              | Start right        | End right          | Place right        | Title right        | Invented | Posts with every sitting right |
| --- | ------------------ | ------------------ | ------------------ | ------------------ | ------------------ | -------- | ------------------------------ |
| r0  | 11/99 [0.06, 0.19] | 10/11 [0.62, 0.98] | 11/11 [0.74, 1.00] | 10/11 [0.62, 0.98] | 10/11 [0.62, 0.98] | 0        | 8/49 [0.09, 0.29]              |
| a   | 90/99 [0.84, 0.95] | 83/90 [0.85, 0.96] | 77/90 [0.77, 0.91] | 78/90 [0.78, 0.92] | 69/90 [0.67, 0.84] | 223      | 34/49 [0.55, 0.80]             |
| b   | 92/99 [0.86, 0.97] | 85/92 [0.85, 0.96] | 77/92 [0.75, 0.90] | 79/92 [0.77, 0.92] | 69/92 [0.65, 0.83] | 223      | 34/49 [0.55, 0.80]             |
| c   | 92/99 [0.86, 0.97] | 85/92 [0.85, 0.96] | 77/92 [0.75, 0.90] | 79/92 [0.77, 0.92] | 68/92 [0.64, 0.82] | 224      | 34/49 [0.55, 0.80]             |
| d   | 25/99 [0.18, 0.35] | 24/25 [0.80, 0.99] | 25/25 [0.87, 1.00] | 24/25 [0.80, 0.99] | 24/25 [0.80, 0.99] | 0        | 15/49 [0.20, 0.45]             |
| e   | 97/99 [0.93, 0.99] | 95/97 [0.93, 0.99] | 94/97 [0.91, 0.99] | 90/97 [0.86, 0.96] | 75/97 [0.68, 0.85] | 348      | 37/49 [0.62, 0.85]             |
| f   | 90/99 [0.84, 0.95] | 83/90 [0.85, 0.96] | 77/90 [0.77, 0.91] | 78/90 [0.78, 0.92] | 69/90 [0.67, 0.84] | 223      | 34/49 [0.55, 0.80]             |

**③ What the app publishes**

|     | Published right     | Found              | Missed | Wrongly published |
| --- | ------------------- | ------------------ | ------ | ----------------- |
| r0  | 9/11 [0.52, 0.95]   | 9/62 [0.08, 0.25]  | 53     | 2                 |
| a   | 32/79 [0.30, 0.52]  | 32/62 [0.39, 0.64] | 30     | 47                |
| b   | 33/79 [0.32, 0.53]  | 33/62 [0.41, 0.65] | 29     | 46                |
| c   | 33/80 [0.31, 0.52]  | 33/62 [0.41, 0.65] | 29     | 47                |
| d   | 23/25 [0.75, 0.98]  | 23/62 [0.26, 0.50] | 39     | 2                 |
| e   | 42/107 [0.31, 0.49] | 42/62 [0.55, 0.78] | 20     | 65                |
| f   | 32/79 [0.30, 0.52]  | 32/62 [0.39, 0.64] | 30     | 47                |

Off Gwanak among the wrongly published, r0: 0
Off Gwanak among the wrongly published, a: 0
Off Gwanak among the wrongly published, b: 0
Off Gwanak among the wrongly published, c: 0
Off Gwanak among the wrongly published, d: 0
Off Gwanak among the wrongly published, e: 0
Off Gwanak among the wrongly published, f: 0

With a day alone also published:

**③ What the app publishes**

|     | Published right     | Found              | Missed | Wrongly published |
| --- | ------------------- | ------------------ | ------ | ----------------- |
| r0  | 9/11 [0.52, 0.95]   | 9/67 [0.07, 0.24]  | 58     | 2                 |
| a   | 37/79 [0.36, 0.58]  | 37/67 [0.43, 0.67] | 30     | 42                |
| b   | 38/79 [0.37, 0.59]  | 38/67 [0.45, 0.68] | 29     | 41                |
| c   | 38/80 [0.37, 0.58]  | 38/67 [0.45, 0.68] | 29     | 42                |
| d   | 23/25 [0.75, 0.98]  | 23/67 [0.24, 0.46] | 44     | 2                 |
| e   | 42/107 [0.31, 0.49] | 42/67 [0.51, 0.73] | 25     | 65                |
| f   | 37/79 [0.36, 0.58]  | 37/67 [0.43, 0.67] | 30     | 42                |

Off Gwanak among the wrongly published, r0: 0
Off Gwanak among the wrongly published, a: 0
Off Gwanak among the wrongly published, b: 0
Off Gwanak among the wrongly published, c: 0
Off Gwanak among the wrongly published, d: 0
Off Gwanak among the wrongly published, e: 0
Off Gwanak among the wrongly published, f: 0

### (a) per Source, today's policy

**① Is it an event (per post)**

|           | Found | Missed | Wrongly taken | Rightly left | Recall             | Precision          |
| --------- | ----- | ------ | ------------- | ------------ | ------------------ | ------------------ |
| SNU Now   | 29    | 0      | 0             | 1            | 29/29 [0.88, 1.00] | 29/29 [0.88, 1.00] |
| extra.snu | 20    | 0      | 5             | 5            | 20/20 [0.84, 1.00] | 20/25 [0.61, 0.91] |
| Both      | 49    | 0      | 5             | 6            | 49/49 [0.93, 1.00] | 49/54 [0.80, 0.96] |

**② The sittings (of the posts that announce an event; start, end, place and title among those found)**

|           | Found              | Start right        | End right          | Place right        | Title right        | Invented | Posts with every sitting right |
| --------- | ------------------ | ------------------ | ------------------ | ------------------ | ------------------ | -------- | ------------------------------ |
| SNU Now   | 34/40 [0.71, 0.93] | 27/34 [0.63, 0.90] | 28/34 [0.66, 0.92] | 32/34 [0.81, 0.98] | 26/34 [0.60, 0.88] | 0        | 22/29 [0.58, 0.88]             |
| extra.snu | 56/59 [0.86, 0.98] | 56/56 [0.94, 1.00] | 49/56 [0.76, 0.94] | 46/56 [0.70, 0.90] | 43/56 [0.64, 0.86] | 223      | 12/20 [0.39, 0.78]             |
| Both      | 90/99 [0.84, 0.95] | 83/90 [0.85, 0.96] | 77/90 [0.77, 0.91] | 78/90 [0.78, 0.92] | 69/90 [0.67, 0.84] | 223      | 34/49 [0.55, 0.80]             |

**③ What the app publishes**

|           | Published right    | Found              | Missed | Wrongly published |
| --------- | ------------------ | ------------------ | ------ | ----------------- |
| SNU Now   | 18/20 [0.70, 0.97] | 18/27 [0.48, 0.81] | 9      | 2                 |
| extra.snu | 14/59 [0.15, 0.36] | 14/35 [0.26, 0.56] | 21     | 45                |
| Both      | 32/79 [0.30, 0.52] | 32/62 [0.39, 0.64] | 30     | 47                |

Off Gwanak among the wrongly published, SNU Now: 0
Off Gwanak among the wrongly published, extra.snu: 0
Off Gwanak among the wrongly published, Both: 0

### Every wrongly published sitting, and why the checks let it by

- c-111 (a, b, c, f): **43 sittings.** The Judgement took extra.snu's placeholder row "2026.09.16. 00:00 ~ 2026.10.28. 00:00" as `overPeriod: true`, and the checks let a period by without a time of day. As one event per open day, a weekly class of six dates becomes 43 published days. **A real fault** of the checks, and the largest cost in these results.
- c-196 (e): **61 sittings.** Sonnet read a summer badminton club's span (06-22 to 08-21) as a period at `71 체육관`; the same fault, and since the ruling the post is no event at all.
- c-180, 09-15 and 09-16 18:30 at 종합운동장 (a, b, c, e, f): 스누런 recruits selected runners; the Judgement reads their practice as events, and no check can tell a sitting only for selected members. The labelling passes disagreed on this post too.
- c-024, 11-20 14:00 at 500동 (r0, a, c, d, e, f): the 일시 line says 14:00; the gold takes registration, 13:30, as the start (guide rule 5). A labelling convention more than a fault.
- c-068, 12-09 16:00 at `6 인문관5` (all): "인문관 6동" is read by its number; the gold was ruled by name, `7 인문관6`.

### What the experiments say

60 posts: the intervals are wide, and a difference of a few sittings is within them; the labels are agents', unchecked.

- **① Events.** The Judgement takes all 49 announcing posts against the rules' 11, and wrongly takes 5: four summer clubs that give only a span (c-125, c-126, c-128, c-140; no events since the ruling) and c-180. Sonnet (e) wrongly takes 7.
- **② Sittings.** It finds 90 of 99 gold sittings (a) and 97 on Sonnet (e). Start and place are right for about nine in ten found; end for eight or nine in ten. Title right is about three in four; the rest are named sittings among several, which the system cannot title without names. Invented sittings are mostly the clubs' long placeholder periods, reported but not published (c-125, c-126, c-128, c-140).
- **③ Publication.** Found 32 of 62 (a), 42 on Sonnet (e), against the rules' 9; asking the Judgement on every post (b, c) adds one. Published right is low only because of the period fault: without c-111, (a) would publish 32 right of 36. The bare-number rule (d) is right 23 of 25 with no call, and before the Judgement (f) it changes no score and saves 15% of the calls.
- **The day-alone policy** adds five sittings found, all days of LnL series with no hour.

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

### Recommendation, a note for the user

Nothing in the product was changed. Keep today's shape, (a), on Haiku 5.5, and:

1. **First, fix the checks** so that a period over several days whose times are both 00:00 (extra.snu's placeholder rows) is not accepted as `overPeriod` unless the post calls it an exhibition or an open period (`src/global-events/judgement-checks.ts`). Under one event per open day it is the largest source of wrong publications here (c-111, c-196).
2. Give the rules the Source's campus default (`namedPlace(session.place, places, POST_SOURCES[source].campusDefault)` where `isReadByRules` is decided in `collected-posts.service.ts`): the same sessions, without a call.
3. Make the checks accept the place wordings, weekly dates and approximate ends listed above.
4. Try Sonnet 5.5 for extra.snu only, as a setting, on the held-out part once the thresholds are ruled. A prompt variant for members-only recruiting (c-180) is the next experiment worth running.

## Set D: same-event pairs from set C

(`set-d.yaml`, 2026-12-03): 115 pairs of posts that announce an event, drawn from fixed pools with the seed 20261203 (`set-c/pairs.mjs`): every pair linked by a body link (2), every pair with a sitting on the same day at the same Place (35), every same-day pair with similar titles (title-bigram Dice ≥ 0.3; 3 more), then series rounds that look alike on other days (35), same-day pairs across Sources (25) and within one Source (15). Labelled as set C is, by agents: `labels/d.first.yaml`, `labels/d.second.yaml` (each pass three agents over about 38 pairs, quoting the evidence), and `labels/d.gold.yaml`. The passes agree on all 115 (κ 1.000), so no third reading was needed. **Only 6 pairs are the same event** (5%): the two body links (178760 → `PGM012002417`, 178520 → `PGM012002409`), two LnL student-only ↔ OpenLnL classes at the same time and room, the 9/18 corner within the Major Universe week, and an OpenLnL 9/14 talk posted twice. Set C, a random draw of 200 posts from two Sources over three months, holds too few true pairs to measure the same-event step on its own. More can come from production's stored `snu_events` posts against the extra.snu programmes of the same weeks (the body links and the shared titles of a week), and set B's 43 true pairs remain; nothing was fetched for this yet.
