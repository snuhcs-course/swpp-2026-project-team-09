# Set C: a random set for the whole collection step

Set C measures the collection step as a whole, the rules and the AI together, on posts drawn at random from both Sources, whatever the rules read of them. It is reported per Source and combined. Set A, the hand-picked set of posts the rules could not publish, and set B stay as they are; their record is `README.md`.

Labelled under the team's written rules (the definition of an event, selected programmes, periods and sittings, places: `labels/GUIDE.md`), with AI assistance: two independent passes that did not see each other, a third reading of every disagreement, and a full audit by a different model. A human check of a seeded sample of 30 is prepared (`labels/calibration/c-human-check.csv`, `.html`) and not yet done. The thresholds in `thresholds-c.yaml` were ruled by the user on 2026-12-04, before any model read the held-out part.

## The posts

- **Listed:** SNU Now: every post the site's default list (`/snunow/events?page=N`, newest first, no filter) showed above the old sets' newest post, `bbsidx` 178455–180512: 243 posts, pages 1–22. extra.snu: the default list (pages 1–3, 28 programmes) and the closed list (`applyChkCdSh=0003`, pages 1–30, 360 programmes), 388 in all, of which 110 were already in `posts.yaml`. Only 48 programmes are newer than the old sets' newest (`PGM012002415`), so the closed list is taken as a fixed page range.
- **Drawn:** seed 20261203 (mulberry32, Fisher–Yates over the keys sorted; SNU Now first, then extra.snu from the same stream). SNU Now takes the first 100 of its order; extra.snu was fetched in its order until 100 programmes were saved. None redirected to a sign-in, so the first 100 were saved and none skipped (0%).
- **Fetched:** 2026-12-03 17:58–18:17 (KST), one request at a time, two seconds apart; SNU Now by plain requests, extra.snu in a browser as its collector opens pages. The firewall and the waiting room held nothing. Saved as the earlier posts are: the anonymous `OWASP_CSRFTOKEN` is `REMOVED`, the rest as received. The records follow the earlier ones in `posts.yaml`, which are unchanged.
- **Parts** (2026-12-03, before any model call on set C): 60 posts for development, 30 of each Source, and 140 held out, drawn with the seed 20261203 (`set-c/split.mjs`) and written as `part` in `set-c.yaml`. Experiments run on the development part only, with set A as more development data. No evaluated model read the held-out part until the user had ruled on `thresholds-c.yaml` (2026-12-04); it was then read once ("The held-out read", below).
- **Across Sources:** two SNU Now posts link to a programme in the set: 178760 → `PGM012002417` and 178520 → `PGM012002409`. Several programmes are rounds of one series (힐링요가, OpenLnL, Field Connection, SNU AI.MED Talks), each its own programme.

## Labels

- **Labels** (2026-12-03), under the team's written rules in `labels/GUIDE.md`, with AI assistance. Two passes of Claude agents (Opus 5.5), eight agents each over 25 posts, read the same plain-text packet of each post without seeing the other pass: `labels/c.first.yaml` (`claude-agent-1`) and `labels/c.second.yaml` (`claude-agent-2`), never edited afterwards. A third agent re-read the 9 items where they differ. The rules are in `labels/GUIDE.md`, "Set C". The shape is `labelsCSchema`: sessions within one day, periods over many days, `online`, `irregular`, and the quoted `evidence` of every time and place; it has no `mayPublish` and no `overPeriod`, which the scoring computes.
- **Posters.** The text passes read no images, and 18 items said `poster: unread` (c-105's days were also only in an image). Their 25 poster images, only those the saved pages reference, were fetched on 2026-12-03 one at a time, two seconds apart (SNU Now's attachments need the post as referer; extra.snu's in the browser after its page), into `posters/` (18 MB) with `posters.yaml`. Two agents read them separately, each completing its own pass's items: `labels/c.first.posters.yaml` and `labels/c.second.posters.yaml`. They agree on every time, place and sitting, so no third reading was needed. The posters filled times or places in 12 items; 6 add nothing the text lacks.
- **Names** (2026-12-03). Each session and period has `name`: the sitting's own name as the post writes it (a talk title, a programme, a class), or null. The app computes each sitting's title from it, by the rule the user confirmed on 2026-12-03: one event from a post is the post's title; a sitting with its own name "title · name"; a sitting without a name, and every day a period expands to, "title (n회차)", numbered by date within the post; the days of a named period "title · name (n회차)". Labelled by the same process: two agents each over the 182 posts that had a sitting before the ruling below, in four batches (`labels/c.first.names.yaml`, `labels/c.second.names.yaml`); they agree on 237 of 264 rows (0.898), mostly differing on whether one talk of a numbered series has a name; a third agent settled the 26 posts that differ. 78 rows have a name.
- **The gold file**, `labels/c.gold.yaml`: an item both passes agree on is the first pass's (`settledBy: agreement`, 153 left), the third reading's where they differ (`third-reading`, 4 left), 30 corrected by the audit below (`audit-2026-12-03`), the poster reading where there is one, 12 changed by the user's rulings below (`ruling-2026-12-03`; c-100, one of the span items, was changed again by the audit), and one item `ruled` by a rule given for it: c-137 is the exhibition week 9/14–9/18 09:00–18:00 its body describes, though its title and poster name only that page's 9/18 corner. No item is `needsHuman` since the audit. 9 items are `irregular`.
- **The user's rulings of 2026-12-03.** (1) A post announces an event only when it (text or poster) gives at least one day people gather; a span alone is no evidence of an event ("동아리 활동이지 행사라는 근거는 없잖아"). Applied mechanically to the gold file: the 12 items whose only content was a period with unknown open days became `announcesEvent: false`, their span kept in the note (`settledBy: ruling-2026-12-03`); no item had such a period beside real sittings. They are summer LnL clubs and classes (c-125, c-126, c-128, c-134, c-140, c-141, c-169, c-182, c-195, c-196, c-198) and **c-100, the library's small exhibition (12/4–12/19), whose open days the post does not give**: the rule as written takes it too. The first files are unchanged. (2) A time or place found only in a poster is publishable truth, as the gold already has it; the product is to get a path that reads posters.
- **`isEvent`** (2026-12-03). The field was first labelled as `announcesEvent`, the Judgement's name. It was renamed `isEvent` in every set C label file by one mechanical commit that changes the key and nothing else, the frozen pass files included; sets A and B keep their name. The system's answer still says `announcesEvent`, which the scorer reads as `isEvent`. The criterion agreed with the user is in `labels/GUIDE.md`: no sign-up needed, or a sign-up anyone may make (first come included), is an event; chosen after an interview or review, a gathering only for those already chosen, or no day people gather is not. Of the nine gold events that looked "chosen", the audit below found five chosen by the body's own words and made them no events (c-110, c-157, c-159, c-160, c-172); c-107, c-124 and c-190 ("대상자 선정 후 ZOOM 링크 발송") and c-197 (a recruiting talk) stay events. `weekdays: unknown` is gone from the gold shape: the pass files still hold it, as they were labelled.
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

- **What the gold file holds:** 164 posts are events (SNU Now 94, extra.snu 70), 36 are not. 220 sessions (107 and 113), 13 of them hybrid and 44 online, 5 without a time of day. 11 periods (5 and 6): weekdays `all` 6, a list 5. 73 sittings have a name.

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
| SNU Now   | 39    | 55     | 1             | 5            | 39/94 [0.32, 0.52]  | 39/40 [0.87, 1.00] |
| extra.snu | 1     | 69     | 5             | 25           | 1/70 [0.00, 0.08]   | 1/6 [0.03, 0.56]   |
| Both      | 40    | 124    | 6             | 30           | 40/164 [0.18, 0.31] | 40/46 [0.74, 0.94] |

**② The sittings (of the posts that announce an event; start, end, place and title among those found)**

|           | Found               | Start right        | End right          | Place right        | Title right        | Invented | Posts with every sitting right |
| --------- | ------------------- | ------------------ | ------------------ | ------------------ | ------------------ | -------- | ------------------------------ |
| SNU Now   | 38/136 [0.21, 0.36] | 38/38 [0.91, 1.00] | 38/38 [0.91, 1.00] | 37/38 [0.87, 1.00] | 37/38 [0.87, 1.00] | 2        | 36/94 [0.29, 0.48]             |
| extra.snu | 1/146 [0.00, 0.04]  | 1/1 [0.21, 1.00]   | 1/1 [0.21, 1.00]   | 1/1 [0.21, 1.00]   | 1/1 [0.21, 1.00]   | 25       | 1/70 [0.00, 0.08]              |
| Both      | 39/282 [0.10, 0.18] | 39/39 [0.91, 1.00] | 39/39 [0.91, 1.00] | 38/39 [0.87, 1.00] | 38/39 [0.87, 1.00] | 27       | 37/164 [0.17, 0.30]            |

**③ What the app publishes**

|           | Published right    | Found               | Missed | Wrongly published |
| --------- | ------------------ | ------------------- | ------ | ----------------- |
| SNU Now   | 37/40 [0.80, 0.97] | 37/92 [0.31, 0.50]  | 55     | 3                 |
| extra.snu | 1/26 [0.01, 0.19]  | 1/94 [0.00, 0.06]   | 93     | 25                |
| Both      | 38/66 [0.46, 0.69] | 38/186 [0.15, 0.27] | 148    | 28                |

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

`thresholds-c.yaml` was proposed on 2026-12-03, before any result, and **ruled by the user on 2026-12-04**, after the development runs and before any held-out call. Every value was ruled as proposed except found (③, sittings published right ÷ sittings that may be published): first proposed at 0.40 (floor) and 0.60 (target), ruled at **0.70 and 0.85**. That raise was made knowing the development figure (found 0.74–0.80 over the k = 3 runs of A, 0.80 for B1), not the held-out one. Ruled values:

| Threshold                                                  | Kind       | Value                |
| ---------------------------------------------------------- | ---------- | -------------------- |
| Published right (③ right ÷ published)                      | floor      | 0.95                 |
| Published right                                            | target     | 0.98                 |
| Found (③ right ÷ may be published)                         | floor      | 0.70 (proposed 0.40) |
| Found                                                      | target     | 0.85 (proposed 0.60) |
| Events recall (posts with a sitting published ÷ events)    | target     | 0.60                 |
| Events precision (events ÷ posts with a sitting published) | floor      | 0.95                 |
| Per Source                                                 | diagnostic | reported, not judged |

## Experiments on how to use the AI

(2026-12-03, development part only, 60 posts; `c-experiments.run.ts`, `pnpm eval:collection:c-experiments`). Every answer is in `eval/results/collection-c-experiments/` (`base.json` Haiku 5.5, `up.json` and `up-posters.json` Sonnet 5.5, `results.json` every post's reading and its scores, `results.md` the tables), and a rerun reads them back with no call. Through OpenRouter, the production path. **Spent: USD 0.58 of the USD 10 cap.** No production code was changed: each variant is played in the run. Set A was not used: its labels have the old shape, which this scorer does not read.

Variants: r0 the rules alone; (a) today: the rules, the Judgement only for a post with a session they did not read; (b) the Judgement on every post, its sessions in place of the rules'; (c) as (b), the rules' session kept on a day it does not cover; (d) the rules with a bare building number read on Gwanak, no AI; (e) as (c) on Sonnet 5.5 with the posters; (f) (d), then the Judgement where it misses. Scored again with the three steps on 2026-12-03 from the saved answers, with no call. Cost for the 60 posts: (a) USD 0.029, (b) and (c) 0.034, (e) 0.541, (f) 0.025; median 4 s a call.

### Both Sources, today's policy

**① Is it an event (per post)**

|     | Found | Missed | Wrongly taken | Rightly left | Recall             | Precision          |
| --- | ----- | ------ | ------------- | ------------ | ------------------ | ------------------ |
| r0  | 11    | 36     | 0             | 13           | 11/47 [0.14, 0.37] | 11/11 [0.74, 1.00] |
| a   | 47    | 0      | 7             | 6            | 47/47 [0.92, 1.00] | 47/54 [0.76, 0.94] |
| b   | 47    | 0      | 7             | 6            | 47/47 [0.92, 1.00] | 47/54 [0.76, 0.94] |
| c   | 47    | 0      | 7             | 6            | 47/47 [0.92, 1.00] | 47/54 [0.76, 0.94] |
| d   | 17    | 30     | 1             | 12           | 17/47 [0.24, 0.50] | 17/18 [0.74, 0.99] |
| e   | 46    | 1      | 9             | 4            | 46/47 [0.89, 1.00] | 46/55 [0.72, 0.91] |
| f   | 47    | 0      | 7             | 6            | 47/47 [0.92, 1.00] | 47/54 [0.76, 0.94] |

**② The sittings (of the posts that announce an event; start, end, place and title among those found)**

|     | Found              | Start right        | End right          | Place right        | Title right        | Invented | Posts with every sitting right |
| --- | ------------------ | ------------------ | ------------------ | ------------------ | ------------------ | -------- | ------------------------------ |
| r0  | 11/87 [0.07, 0.21] | 11/11 [0.74, 1.00] | 11/11 [0.74, 1.00] | 11/11 [0.74, 1.00] | 10/11 [0.62, 0.98] | 0        | 10/47 [0.12, 0.35]             |
| a   | 78/87 [0.81, 0.94] | 72/78 [0.84, 0.96] | 65/78 [0.74, 0.90] | 71/78 [0.83, 0.96] | 53/78 [0.57, 0.77] | 235      | 35/47 [0.60, 0.85]             |
| b   | 80/87 [0.84, 0.96] | 74/80 [0.85, 0.97] | 65/80 [0.71, 0.88] | 72/80 [0.81, 0.95] | 53/80 [0.55, 0.76] | 235      | 35/47 [0.60, 0.85]             |
| c   | 80/87 [0.84, 0.96] | 74/80 [0.85, 0.97] | 65/80 [0.71, 0.88] | 72/80 [0.81, 0.95] | 52/80 [0.54, 0.75] | 236      | 34/47 [0.58, 0.83]             |
| d   | 17/87 [0.13, 0.29] | 17/17 [0.82, 1.00] | 17/17 [0.82, 1.00] | 17/17 [0.82, 1.00] | 16/17 [0.73, 0.99] | 8        | 16/47 [0.22, 0.48]             |
| e   | 85/87 [0.92, 0.99] | 84/85 [0.94, 1.00] | 82/85 [0.90, 0.99] | 83/85 [0.92, 0.99] | 59/85 [0.59, 0.78] | 360      | 36/47 [0.63, 0.86]             |
| f   | 78/87 [0.81, 0.94] | 72/78 [0.84, 0.96] | 65/78 [0.74, 0.90] | 71/78 [0.83, 0.96] | 53/78 [0.57, 0.77] | 235      | 35/47 [0.60, 0.85]             |

**③ What the app publishes**

|     | Published right     | Found              | Missed | Wrongly published |
| --- | ------------------- | ------------------ | ------ | ----------------- |
| r0  | 11/11 [0.74, 1.00]  | 11/50 [0.13, 0.35] | 39     | 0                 |
| a   | 26/79 [0.24, 0.44]  | 26/50 [0.39, 0.65] | 24     | 53                |
| b   | 26/79 [0.24, 0.44]  | 26/50 [0.39, 0.65] | 24     | 53                |
| c   | 27/80 [0.24, 0.45]  | 27/50 [0.40, 0.67] | 23     | 53                |
| d   | 17/25 [0.48, 0.83]  | 17/50 [0.22, 0.48] | 33     | 8                 |
| e   | 36/107 [0.25, 0.43] | 36/50 [0.58, 0.83] | 14     | 71                |
| f   | 26/79 [0.24, 0.44]  | 26/50 [0.39, 0.65] | 24     | 53                |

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
| r0  | 11/11 [0.74, 1.00]  | 11/55 [0.12, 0.32] | 44     | 0                 |
| a   | 31/79 [0.29, 0.50]  | 31/55 [0.43, 0.69] | 24     | 48                |
| b   | 31/79 [0.29, 0.50]  | 31/55 [0.43, 0.69] | 24     | 48                |
| c   | 32/80 [0.30, 0.51]  | 32/55 [0.45, 0.70] | 23     | 48                |
| d   | 17/25 [0.48, 0.83]  | 17/55 [0.20, 0.44] | 38     | 8                 |
| e   | 36/107 [0.25, 0.43] | 36/55 [0.52, 0.77] | 19     | 71                |
| f   | 31/79 [0.29, 0.50]  | 31/55 [0.43, 0.69] | 24     | 48                |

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
| extra.snu | 18    | 0      | 7             | 5            | 18/18 [0.82, 1.00] | 18/25 [0.52, 0.86] |
| Both      | 47    | 0      | 7             | 6            | 47/47 [0.92, 1.00] | 47/54 [0.76, 0.94] |

**② The sittings (of the posts that announce an event; start, end, place and title among those found)**

|           | Found              | Start right        | End right          | Place right        | Title right        | Invented | Posts with every sitting right |
| --------- | ------------------ | ------------------ | ------------------ | ------------------ | ------------------ | -------- | ------------------------------ |
| SNU Now   | 34/40 [0.71, 0.93] | 28/34 [0.66, 0.92] | 28/34 [0.66, 0.92] | 33/34 [0.85, 0.99] | 26/34 [0.60, 0.88] | 0        | 24/29 [0.65, 0.92]             |
| extra.snu | 44/47 [0.83, 0.98] | 44/44 [0.92, 1.00] | 37/44 [0.71, 0.92] | 38/44 [0.73, 0.94] | 27/44 [0.47, 0.74] | 235      | 11/18 [0.39, 0.80]             |
| Both      | 78/87 [0.81, 0.94] | 72/78 [0.84, 0.96] | 65/78 [0.74, 0.90] | 71/78 [0.83, 0.96] | 53/78 [0.57, 0.77] | 235      | 35/47 [0.60, 0.85]             |

**③ What the app publishes**

|           | Published right    | Found              | Missed | Wrongly published |
| --------- | ------------------ | ------------------ | ------ | ----------------- |
| SNU Now   | 20/20 [0.84, 1.00] | 20/27 [0.55, 0.87] | 7      | 0                 |
| extra.snu | 6/59 [0.05, 0.20]  | 6/23 [0.13, 0.46]  | 17     | 53                |
| Both      | 26/79 [0.24, 0.44] | 26/50 [0.39, 0.65] | 24     | 53                |

Off Gwanak among the wrongly published, SNU Now: 0
Off Gwanak among the wrongly published, extra.snu: 0
Off Gwanak among the wrongly published, Both: 0

### Every wrongly published sitting, and why the checks let it by

Against the gold after the audit; the rules alone publish none wrong on the development part.

- c-111 (a, b, c, f): **43 sittings.** The Judgement took extra.snu's placeholder row "2026.09.16. 00:00 ~ 2026.10.28. 00:00" as `overPeriod: true`, and the checks let a period by without a time of day. As one event per open day, a weekly class of six dates becomes 43 published days. **A real fault** of the checks, and the largest cost in these results.
- c-196 (e): **61 sittings.** Sonnet read a summer badminton club's span (06-22 to 08-21) as a period at `71 체육관`; the same fault, and since the ruling the post is no event at all.
- c-157 (all but r0): **8 sittings.** A group-counselling programme whose participants are chosen after a pre-screening ("Participation depends on the program's fit"), no event since the audit. Its eight weekly sittings are read right, and no check can tell a sitting only for those chosen; the rules with the campus default (d) read them too.
- c-180, 09-15 and 09-16 18:30 at 종합운동장 (a, b, c, e, f): 스누런 recruits selected runners; the Judgement reads their practice as events, for the same reason.
- c-024 and c-068, wrong before the audit, are now published as the gold says: the 일시 line's 14:00, and `6 인문관5` for "인문관 6동".

### What the experiments say

60 posts: the intervals are wide, and a difference of a few sittings is within them; the labels are agents', unchecked.

- **① Events.** The Judgement takes all 47 posts that are events against the rules' 11, and wrongly takes 7: four summer clubs that give only a span (c-125, c-126, c-128, c-140), two group-counselling programmes for those chosen (c-157, c-160) and c-180. Sonnet (e) wrongly takes 9.
- **② Sittings.** It finds 78 of 87 gold sittings (a) and 85 on Sonnet (e). Start and place are right for about nine in ten found; end for eight in ten. Title right is about two in three; the rest are named sittings among several, which the system cannot title without names. Invented sittings are mostly the clubs' long placeholder periods, reported but not published (c-125, c-126, c-128, c-140).
- **③ Publication.** Found 26 of 50 (a), 36 on Sonnet (e), against the rules' 11; asking the Judgement on every post and keeping the rules (c) adds one. Published right is low because of the period fault and the chosen-only programmes: without c-111 and c-157, (a) would publish 26 right of 28. The bare-number rule (d) is right 17 of 25 with no call, its 8 wrong all c-157's.
- **The day-alone policy** adds five sittings found, all days of LnL series with no hour.

- **Why (a) missed 30 of the 62 sittings** (against the gold of commit 2047b7b97, before the rulings and the audit; c-024 and c-068, its two label doubts, have since been corrected), by first cause, from the saved answers (`set-c/missed.run.ts`; no call). The model never left a sitting out: every miss is a sitting it reported, or one it was not asked about.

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

## Audit (2026-12-03)

The user asked for the gold to be checked again by other agents under the same criteria. **Method:** four agents on a different model (Fable 5.2) each read 50 posts blind, wrote their own labels, and only then compared them with `c.gold.yaml`. **Result:** their blind answer equalled the gold in every field for 168 of 200 posts. Their confident errors were in `isEvent` (5), place (1), name (16) and `irregular` (1); none in a date, a time, the number of sittings, a period or `online`. Every correction was checked against the saved page before it was made (`set-c/audit.mjs`), and each changed item says `settledBy: audit-2026-12-03` with the reason in its note. The first files are unchanged. A human check of a seeded sample of 30 is prepared and not yet done.

- **Not events** (the body says participants are chosen): c-110 ("전화 사전면담 … 선정합니다"), c-157 ("pre-screening … Participation depends on the program's fit"), c-159 and c-172 ("선착순 선발이 아닌 … 직접선발 방식으로 최종 참여자 … 선정"), c-160 ("phone screening … will be selected"); and c-170, which gives only a span and the weekday of its title, like its siblings.
- **An event:** c-100, an exhibition open every day of the dates it writes (12-04..12-19, `62-1 중앙도서관 관정관`). The span ruling is for programmes whose gathering days are unknown.
- **Place:** c-068, "인문관 6동" is building number 6, `6 인문관5` (c-094 has the same room and that row).
- **Date:** c-191, 10/28: the title, the table row and the 활동기간 agree; the body's 10/21 is the day sign-up closes. Still `irregular`, no longer `needsHuman`.
- **Start:** c-024 (14:00), c-041 (15:00) and, found in the review, c-070 (10:00, "9:30등록 시작"): a sitting starts at its 일시 line's time, not at registration. A sweep of every gold sitting whose quoted lines mention registration found no other.
- **Names:** null for 13 single sittings whose title already says the name (c-007, c-023, c-029, c-035, c-042, c-045, c-102, c-114, c-122, c-124, c-156, c-162, c-193); added from the table's 강좌명 for c-104 and from the poster for c-105. **Kept against the audit**, because the page's title does not say the name: c-053 ("〈AI와 젠더〉 집중짐담회 3강 개최 안내"), c-054, c-056 and c-087; and c-003, whose title is cut.
- **Other:** c-006 is `irregular` (two classes to choose from at the same time); c-177 and c-190 keep the place as written in `placeText` ("온라인(via Zoom)", "ZOOM을 활용한 비대면").
- **The guide** says the sharper event rule (not an event only when the body says participants are chosen; the table's 선정방법 alone decides nothing, as `직접선발` appears on 36 open classes; a quota, first come, priority or a lottery is still an event), that a dated exhibition is an event, that "N동" is the building number, that the title and table win when they agree against the body, and that a sitting starts at its 일시 line.
- **Left open**, for a person: c-103, c-106 and c-147 (sign-up dated after the sittings), c-108 and c-113 (for residents only), c-002 and c-084 (the 콘서트홀: which 예술관 row), c-070 (베리타스홀: 125 or 125-1), c-009 (which courses are online).

## The lab: how to use the AI (2026-12-03)

Aim: compare ways of using the AI (one prompt, tools, other methods) and choose one. **On the development part only** (60 posts; the Judgement is asked for the 43 the rules do not fully read); the held-out part is read by no evaluated model. Set A gave the worked examples and nothing of set C did. `c-lab.run.ts` with `c-lab.ts`, `c-lab-prompts.ts` and `c-lab-report.ts` (`pnpm eval:collection:c-lab`, LAB_VARIANTS, LAB_BUDGET_USD); every answer is in `eval/results/collection-c-lab/` and a rerun reads it back. Each variant reads a post as the product does (the rules first, then the Judgement where they miss) and goes through the production checks; it changes only what the model is asked, except C, whose named Place the code accepts only when the quoted place line writes that Place's number or name. **Scored on product head f021c4783** (`claude/collection-rules-3d8089`, with P05-127 to P05-133: titles, names and periods in the answer, one event per open day, place wordings, approximate ends, posts naming more days; its prompt holds the event criterion) **and the gold after the audit (dd5625415)**. The first runs, on the head before P05-131 and with the old base prompt, are kept in `collection-c-lab/p0/`. **Spent: USD 2.96 of the USD 15 cap**, through OpenRouter.

Variants: **A** today's code (Haiku 5.5, the product prompt); **B1** + the criterion's sharper lines (body says people are chosen, a table field alone decides nothing, a quota or lottery is still an event, start at the 일시 line, title and table over the body, names only when the notice names sittings apart); **B2** B1 + seven worked examples from set A; **B3** B1 with a higher reasoning effort (first runs only: OpenRouter applied no reasoning to Haiku, same cost, no gain); **B4** B2 + one hand-written example of a screened programme; **C1** B1 + the whole Place list, the answer naming a Place; **C2** B1 + a tool `findPlace` (up to three calls); **D** the weekday tools are superseded by the product's period shape (P05-128/129), and a poster tool is played as F's posters, given when the post has them; **E1** two calls (find the lines, then read only them); **E2** a self-check: B2 run twice, publishing only what both publish; **G** B1 + the rules' reading as hints; **F** B2 on Sonnet 5.5 and Opus 5.5, with and without posters; **r2, r3** repeats of the same variant.

| Variant               | Model      | ③ Found (SNU · extra) | ③ Wrong | ① Precision | ① Recall | ② Start · end · place · title right | ② Found | Cost   | Time  | Failed calls | c-157 ×8, c-160 ×4 (screened) · c-180 |
| --------------------- | ---------- | --------------------- | ------- | ----------- | -------- | ----------------------------------- | ------- | ------ | ----- | ------------ | ------------------------------------- |
| A-today-r2            | haiku-5.5  | 40/50 (24/27 · 16/23) | 14      | 47/50       | 47/47    | 71/78 · 66/78 · 76/78 · 52/78       | 78/87   | $0.032 | 4.4 s | 0            | publishes both, and c-180 ×2          |
| A-today-r3            | haiku-5.5  | 41/50 (24/27 · 17/23) | 14      | 46/49       | 46/47    | 71/77 · 67/77 · 75/77 · 54/77       | 77/87   | $0.031 | 4.3 s | 0            | publishes both, and c-180 ×2          |
| A-today               | haiku-5.5  | 39/50 (22/27 · 17/23) | 14      | 46/49       | 46/47    | 67/73 · 57/73 · 71/73 · 58/73       | 73/87   | $0.030 | 4.1 s | 0            | publishes both, and c-180 ×2          |
| B1-criterion-r2       | haiku-5.5  | 40/50 (24/27 · 16/23) | 12      | 46/48       | 46/47    | 70/81 · 65/81 · 75/81 · 43/81       | 81/87   | $0.030 | 4.0 s | 0            | publishes both                        |
| B1-criterion          | haiku-5.5  | 40/50 (24/27 · 16/23) | 12      | 45/47       | 45/47    | 66/72 · 62/72 · 70/72 · 49/72       | 72/87   | $0.032 | 4.0 s | 0            | publishes both                        |
| B2-examples+E2-second | haiku-5.5  | 39/50 (23/27 · 16/23) | 12      | 44/46       | 44/47    | 74/75 · 70/75 · 73/75 · 59/75       | 75/87   | $0.070 | 3.6 s | 0            | publishes both                        |
| B2-examples-r3        | haiku-5.5  | 38/50 (22/27 · 16/23) | 12      | 45/47       | 45/47    | 70/76 · 66/76 · 74/76 · 55/76       | 76/87   | $0.036 | 3.8 s | 0            | publishes both                        |
| B2-examples           | haiku-5.5  | 45/50 (24/27 · 21/23) | 12      | 44/46       | 44/47    | 74/75 · 70/75 · 73/75 · 59/75       | 75/87   | $0.035 | 3.6 s | 0            | publishes both                        |
| B4-screening          | haiku-5.5  | 24/50 (15/27 · 9/23)  | 12      | 46/58       | 46/47    | 44/46 · 41/46 · 44/46 · 37/46       | 46/87   | $0.028 | 4.2 s | 0            | publishes both                        |
| C1-place-list         | haiku-5.5  | 40/50 (24/27 · 16/23) | 12      | 44/46       | 44/47    | 65/71 · 61/71 · 69/71 · 54/71       | 71/87   | $0.044 | 4.7 s | 0            | publishes both                        |
| C2-place-tool         | haiku-5.5  | 40/50 (24/27 · 16/23) | 12      | 44/46       | 44/47    | 74/75 · 70/75 · 73/75 · 46/75       | 75/87   | $0.043 | 5.3 s | 0            | publishes both                        |
| E1-two-calls          | haiku-5.5  | 38/50 (22/27 · 16/23) | 12      | 40/42       | 40/47    | 55/61 · 50/61 · 59/61 · 47/61       | 61/87   | $0.036 | 6.2 s | 0            | publishes both                        |
| E2-second             | haiku-5.5  | 39/50 (23/27 · 16/23) | 12      | 44/46       | 44/47    | 69/75 · 65/75 · 73/75 · 55/75       | 75/87   | $0.035 | 3.5 s | 0            | publishes both                        |
| F-haiku-posters       | haiku-5.5  | 40/50 (24/27 · 16/23) | 12      | 45/47       | 45/47    | 78/80 · 74/80 · 79/80 · 54/80       | 80/87   | $0.038 | 3.8 s | 1            | publishes both                        |
| F-opus                | opus-5.5   | 40/50 (24/27 · 16/23) | 12      | 46/48       | 46/47    | 70/81 · 66/81 · 79/81 · 57/81       | 81/87   | $1.081 | 4.8 s | 0            | publishes both                        |
| F-sonnet-posters      | sonnet-5.5 | 45/50 (24/27 · 21/23) | 12      | 44/46       | 44/47    | 82/83 · 78/83 · 82/83 · 53/83       | 83/87   | $0.592 | 4.2 s | 2            | publishes both                        |
| F-sonnet              | sonnet-5.5 | 40/50 (24/27 · 16/23) | 12      | 45/47       | 45/47    | 64/76 · 60/76 · 74/76 · 55/76       | 76/87   | $0.564 | 3.7 s | 0            | publishes both                        |
| G-rules-hints         | haiku-5.5  | 40/50 (24/27 · 16/23) | 12      | 45/47       | 45/47    | 70/76 · 60/76 · 70/76 · 44/76       | 76/87   | $0.031 | 3.8 s | 0            | publishes both                        |

Columns: ③ sittings found of the 50 that may be published (SNU Now · extra.snu) and wrongly published; ① event precision and recall; ② start, end, place and title right among the gold sittings found; cost for the 60 posts; median time per call.

What the table says:

- **One run differs from another by up to 7 sittings.** The same prompt found 39, 40 and 41 (A) and 45, 39 and 38 (B2); almost all of the swing is c-137, a five-day exhibition that one run reports as a period and the next does not. Differences of a few sittings between single runs are noise.
- **The Haiku variants sit at about 40 of 50 found.** No prompt, tool or second call moves that: B1, C1, C2 and G found 40; E1 found 38 and missed seven events; B4's extra example made it worse (24, and 12 posts wrongly taken). A larger model does not either: Sonnet 40 (45 with the posters, on c-137 again), Opus 40, at 17 and 31 times the cost.
- **Wrongly published: every variant publishes c-157 (8) and c-160 (4)**, group-counselling programmes whose participants are chosen after a phone screening ("pre-screening … Participation depends on the program's fit", "phone screening … will be selected"). The model reads them as open classes in every prompt, even with an example. **Only A also publishes c-180** (2): the criterion's lines remove it.
- **What every variant misses** (B1, B2, A, Sonnet): c-004 and c-011, whose time or place is only in the poster (the checks refuse a value the text does not quote, even when the model reads the poster); c-193, "서울대학교 중앙도서관", which no Place matches; one day each of c-075 and c-104; and c-137's week when the run does not report the period.
- **② is high where it counts:** start and place are right for 94–99% of the sittings found by B2, Sonnet and Opus; title right is about 70%, the rest named sittings among several.

**Choice: B1 on Haiku 5.5**, today's shape with the criterion's sharper lines in the prompt. It finds as much as anything tried (40 of 50, steady over two runs), publishes no post that is not an event except the screened programmes, and costs what today's does: **about USD 0.05 per 100 posts** (USD 0.0007 a call, 4 s). B2's examples raise ② slightly but not ③ beyond noise, for 10% more; the larger models, the Place list, the tool, two calls and the self-check add cost and no sittings.

**For session collection-rules to build** (product code):

1. `judgement-model.ts`: add B1's lines (`CRITERION` in `c-lab-prompts.ts`, less what the prompt already says) to `INSTRUCTIONS`, as a named prompt variant.
2. A check for chosen participants: when the post's body says participants are chosen (선정, 선발, 심사, 면담, 합격자, screening, "will be selected", "depends on … fit"), its sessions stay Drafts for an Administrator instead of being published. No prompt fixed c-157 and c-160; a check would remove all 12 wrong sittings.
3. The poster path the user ruled on: a value read from a poster must be able to pass the checks with the poster as its source (c-004, c-011).
4. Place wording: "서울대학교 중앙도서관" names `62 중앙도서관 본관` (c-193).
5. Periods: an exhibition written as a dated week with daily hours (c-137) should be reported as a period every time; worth a rule-side reading so it does not depend on the run.

## How this follows the course (2026-12-04)

The course's lectures and guidelines on evaluating AI features, applied to set C's Judgement: TDG = Testing Documentation Guidelines, W8-1 = "Testing (Part III)", W11-1, W11-2 = "Alpha, Beta, and Release", W5-2, with pages in brackets. Everything that calls a model ran on the development part only (60 posts); the held-out part was read by no evaluated model until the user ruled on `thresholds-c.yaml`, and was then read once with k = 3 ("The held-out read", below). Scored on product head f021c4783 and the gold after the audit; the figures below are `eval/results/collection-c-course.md`.

1. **Repeated runs** [W8-1 p33, p45; W11-2 p45, p50]. Each post's publish verdict over k = 3 independent runs of today's code (A) and of the chosen variant (B1, Haiku 5.5). A post is right in a run when every sitting it may publish is published right and nothing is published wrong. pass@k is the share right in at least one run, pass^k the share right in all of them; the figures in brackets are 1 − (1 − p)^k and p^k from p alone, which assume runs and posts independent and so understate pass^k here, where a post tends to be right or wrong every time. **pass^k is the one that matters for Users**: a post must come out right every time it is collected, not once in three.

| Variant | Posts | k   | p     | pass@k measured (from p) | pass^k measured [95% CI] (from p) |
| ------- | ----- | --- | ----- | ------------------------ | --------------------------------- |
| A       | 60    | 3   | 0.839 | 0.850 (0.996)            | 0.833 [0.72, 0.91] (0.590)        |
| B1      | 60    | 3   | 0.867 | 0.867 (0.998)            | 0.867 [0.76, 0.93] (0.651)        |

2. **Settings and command** [TDG p3; W11-2 p46 "version model + prompt + rubric together"]. Model `anthropic/claude-haiku-5.5` through OpenRouter, the production path (any provider that keeps to the schema and trains on nothing: `require_parameters`, `data_collection: deny`). Temperature and top-p are not set (the provider's defaults; the Anthropic path refuses them), and no seed is set: neither OpenRouter nor Anthropic offers one, which is why the runs are repeated. Structured output with the product's schema, `maxRetries` 0, at most 6,000 output tokens and 120 s a call in the lab (production: 4,000 and 60 s). Prompt version: the first 12 hex digits of SHA-256 over the instructions, kept with every answer: A `e9c9256a9637` (the product's `INSTRUCTIONS` at f021c4783), B1 `951e38d915e6` (that plus `CRITERION` in `c-lab-prompts.ts`). The rubric is the scorer at the same commit (`score-c.ts`, `c-sittings.ts`, `c-course.ts`). Commands, from main-server, with the OpenRouter key in the environment:
   - `LAB_VARIANTS=A-k1,A-k2,A-k3,B1-k1,B1-k2,B1-k3 LAB_BUDGET_USD=1 pnpm eval:collection:c-lab` runs them (a saved answer is read back, not asked again);
   - `pnpm eval:collection:c-course` prints the figures of this section into `eval/results/collection-c-course.md`.
3. **Assertion per case, not exact string matching** [TDG p3]. The rubric, per field: a sitting is _found_ when the system has a sitting on the same day (Seoul); its _start_ is right at the same minute, or both without a time of day; its _end_ likewise; its _place_ when the Place id is the gold's (the model's wording is free; the code names the Place); its _title_ when the title computed by the confirmed rule on both sides is the same; a _published_ sitting is right when it is on the gold sitting's day, at its Place and minute. Events, per post, by `isEvent`.
4. **A balanced set** [W8-1 p36]. Of the 60 development posts, 34 should publish at least one sitting and 26 should publish none: 13 are not events (2 of them programmes for those chosen) and 13 are events with no sitting that may be published (online, no Place, or a day alone). Over all 200: 164 events and 36 not.
5. **Efficiency** [W8-1 p28; W5-2 p22; W11-1 p49]. Per call of the Judgement, over 3 runs × the 43 posts the rules do not fully read (N = 129 each), on 2026-12-04 from Seoul through OpenRouter; intervals are 95% percentile-bootstrap intervals (2,000 resamples, seed 20261203). Costs are OpenRouter's listed prices.

| Variant | Calls | API calls | Input tokens (mean) | Output tokens (mean) | Latency p50 [95% CI] | p95 [95% CI]        | Cost   | Prompt hash  |
| ------- | ----- | --------- | ------------------- | -------------------- | -------------------- | ------------------- | ------ | ------------ |
| A       | 129   | 129       | 2716                | 880                  | 4.4 s [3.9, 5.1]     | 12.5 s [10.5, 14.0] | $0.092 | e9c9256a9637 |
| B1      | 129   | 129       | 3149                | 843                  | 3.8 s [3.4, 4.1]     | 11.9 s [8.6, 13.7]  | $0.095 | 951e38d915e6 |

Per 100 posts in production that is about 72 calls (the share the rules leave), about USD 0.05 and, at one call at a time, about 5 minutes. 6. **Stored answers for audit** [W8-1 p29]. Every answer is kept per variant and post in `eval/results/collection-c-lab/<variant>.json`: the model's structured answer, the place it named, its cost, time, tokens and prompt hash; `<variant>.result.json` holds what each variant published and its scores. The earlier answers, on the head before the collection fixes, are in `collection-c-lab/p0/`. They are the structured answers the SDK returned, not the raw HTTP exchange: a raw text is kept only for an answer that failed the schema. 7. **Freeze** [TDG p3: cases "may be added but not removed or edited" once frozen]. Set C freezes at **the merge of PR 1004 into `5.0/Main`** (its commit is written here when it merges). Everything up to it, the labels, the rulings, the audit and its review, is before the freeze; after it, cases may only be added, each with a dated note in this file, and no gold value is edited or removed. 8. **Ground truth and its limit** [TDG p3; W8-1 p30 "LLM judges are biased; calibrate them with human labels"; p36]. Labelled under the team's written rules (`labels/GUIDE.md`) with AI assistance: two independent passes, a third reading of every disagreement, and a full audit by a different model. A human check of a seeded sample of 30 (15 of each Source, seed 20261203) is prepared and not yet done: `labels/calibration/c-human-check.csv` and `c-human-check.html` (the page works on a phone and exports the marks as CSV); `pnpm eval:collection:c-calibration score [marked.csv]` writes `labels/c.human-check.yaml` and prints the agreement with its Wilson interval. 9. **Results per run against the thresholds** [TDG p3]. All runs on 2026-12-04, product head f021c4783, gold dd5625415, development part; the thresholds are the draft, every value `proposed`:

| Run   | ③ Found                    | ③ Published right          | Thresholds                                                                                                                                                                                                                                              |
| ----- | -------------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A-k1  | 37/50 = 0.740 [0.60, 0.84] | 37/51 = 0.725 [0.59, 0.83] | c.published-right.floor FAIL (0.73 vs 0.95); c.published-right.target FAIL (0.73 vs 0.98); c.found.floor pass (0.74 vs 0.4); c.found.target pass (0.74 vs 0.6); c.events-recall.target pass (0.98 vs 0.6); c.events-precision.floor FAIL (0.94 vs 0.95) |
| A-k2  | 37/50 = 0.740 [0.60, 0.84] | 37/51 = 0.725 [0.59, 0.83] | c.published-right.floor FAIL (0.73 vs 0.95); c.published-right.target FAIL (0.73 vs 0.98); c.found.floor pass (0.74 vs 0.4); c.found.target pass (0.74 vs 0.6); c.events-recall.target pass (1.00 vs 0.6); c.events-precision.floor FAIL (0.94 vs 0.95) |
| A-k3  | 40/50 = 0.800 [0.67, 0.89] | 40/54 = 0.741 [0.61, 0.84] | c.published-right.floor FAIL (0.74 vs 0.95); c.published-right.target FAIL (0.74 vs 0.98); c.found.floor pass (0.80 vs 0.4); c.found.target pass (0.80 vs 0.6); c.events-recall.target pass (0.98 vs 0.6); c.events-precision.floor FAIL (0.94 vs 0.95) |
| B1-k1 | 40/50 = 0.800 [0.67, 0.89] | 40/52 = 0.769 [0.64, 0.86] | c.published-right.floor FAIL (0.77 vs 0.95); c.published-right.target FAIL (0.77 vs 0.98); c.found.floor pass (0.80 vs 0.4); c.found.target pass (0.80 vs 0.6); c.events-recall.target pass (0.96 vs 0.6); c.events-precision.floor pass (0.96 vs 0.95) |
| B1-k2 | 40/50 = 0.800 [0.67, 0.89] | 40/52 = 0.769 [0.64, 0.86] | c.published-right.floor FAIL (0.77 vs 0.95); c.published-right.target FAIL (0.77 vs 0.98); c.found.floor pass (0.80 vs 0.4); c.found.target pass (0.80 vs 0.6); c.events-recall.target pass (0.96 vs 0.6); c.events-precision.floor pass (0.96 vs 0.95) |
| B1-k3 | 40/50 = 0.800 [0.67, 0.89] | 40/52 = 0.769 [0.64, 0.86] | c.published-right.floor FAIL (0.77 vs 0.95); c.published-right.target FAIL (0.77 vs 0.98); c.found.floor pass (0.80 vs 0.4); c.found.target pass (0.80 vs 0.6); c.events-recall.target pass (0.98 vs 0.6); c.events-precision.floor pass (0.96 vs 0.95) |

**Failure analysis.** Every run fails the published-right floor (0.95): 12 of its 12–14 wrong sittings are c-157 (8) and c-160 (4), group-counselling programmes whose participants are chosen after a phone screening, which the model reads as open classes in every prompt tried (the lab). A's runs also publish c-180 (2) and miss the events-precision floor (0.94); B1's do not. **What changed as a result:** B1's criterion lines are the chosen prompt, and a check for chosen participants, which keeps such a post's sessions as Drafts, is proposed to session collection-rules (the lab's recommendation 2); with it, B1's published-right would be 40 of 40.

## The held-out read (2026-12-04)

The first read of the 140 held-out posts, after the user ruled the thresholds (commit 71ced9f8e precedes these results). **Method:** the product's Judgement as it runs today, variant A (Haiku 5.5, prompt hash `e9c9256a9637`, the same as the development runs), k = 3 independent runs, the same settings and rubric as "How this follows the course". **B1, the prompt chosen on the development part, was not run on the held-out part.** **Gold:** `c.gold.yaml` after the audit (PR 1004's branch at 1661353e8, merged here as 7d84117d3). **Product code:** `src` at c9a6eade9, the parent of f021c4783; the two differ only in the poster reading, which A does not use. Commands, from main-server with the OpenRouter key in the environment: `LAB_VARIANTS=held-out-A-k1,held-out-A-k2,held-out-A-k3 LAB_BUDGET_USD=5 pnpm eval:collection:c-lab`, then `COURSE_PART=held-out pnpm eval:collection:c-course` (`eval/results/collection-c-held-out-course.md`). Every answer is in `eval/results/collection-c-held-out/held-out-A-k<n>.json`, and what each run published and its scores in `held-out-A-k<n>.result.json`. **Spent: USD 0.197**, 267 calls, none failed. Nothing was changed after the read: no prompt, gold or set.

**Balance:** 140 posts; 92 should publish at least one sitting, 48 none (23 not events, 6 of them programmes for those chosen; 25 events with no sitting that may be published).

| Measure            | k1                           | k2                            | k3                           | Threshold (ruled)       | Met                 |
| ------------------ | ---------------------------- | ----------------------------- | ---------------------------- | ----------------------- | ------------------- |
| ③ Published right  | 85/114 = 0.746 [0.66, 0.82]  | 86/115 = 0.748 [0.66, 0.82]   | 85/114 = 0.746 [0.66, 0.82]  | floor 0.95, target 0.98 | missed              |
| ③ Found            | 85/136 = 0.625 [0.54, 0.70]  | 86/136 = 0.632 [0.55, 0.71]   | 85/136 = 0.625 [0.54, 0.70]  | floor 0.70, target 0.85 | missed              |
| ① Events recall    | 111/117 = 0.949 [0.89, 0.98] | 113/117 = 0.966 [0.92, 0.99]  | 112/117 = 0.957 [0.90, 0.98] | target 0.60             | met                 |
| ① Events precision | 111/117 = 0.949 [0.89, 0.98] | 113/119 = 0.9496 [0.89, 0.98] | 112/120 = 0.933 [0.87, 0.97] | floor 0.95              | missed (just under) |

Intervals are Wilson 95%. **pass^3 = 0.757 [0.68, 0.82]** (106 of 140 posts right in every run; pass@3 the same, p = 0.757), against 0.833 [0.72, 0.91] for A on the development part. Per Source (diagnostic): SNU Now published right 0.94, found 0.69–0.71; extra.snu published right 0.61, found 0.56. **Efficiency:** 89 posts of 140 go to the Judgement; per call 2,851 input and 903 output tokens on average, latency p50 4.1 s [3.7, 4.4], p95 11.7 s [9.2, 13.1].

**Every wrong sitting** (29 in each run, the same 29 in all three):

| Post         | Wrong  | Read by                                          | Why                                                                                                                                                                                                                                                                            |
| ------------ | ------ | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| c-167        | 16     | the rules (table rows); the AI answered no event | An overseas volunteer team's training and dispatch, only for those chosen. The AI's no-event answer does not withdraw sittings the rules read: `readingOf` publishes the rules' sittings and the Judgement's side by side. Whether the product does the same is to be checked. |
| c-110        | 6      | the rules                                        | Group counselling, participants chosen after a phone interview, the class c-157 and c-160 showed on the development part.                                                                                                                                                      |
| c-159, c-172 | 1 each | the rules                                        | Workshops whose participants are chosen from applications.                                                                                                                                                                                                                     |
| c-199        | 1      | the rules                                        | A pre-session only for a trip's chosen participants.                                                                                                                                                                                                                           |
| c-146        | 1      | the rules                                        | An after-the-fact registration of students who already took part; nobody is invited.                                                                                                                                                                                           |
| c-070        | 1      | the rules                                        | 호암교수회관 삼성컨벤션센터 taken as another Place than the gold's 125-1 컨벤션센타.                                                                                                                                                                                           |
| c-049        | 1      | the AI                                           | A workshop for about 40 chosen from applications; the gold itself calls it borderline.                                                                                                                                                                                         |
| c-082        | 1      | the AI                                           | Published on 11-20, the 일시 line's day; the gold says 11-27 from the title, header and intro.                                                                                                                                                                                 |

So 26 of the 29 come from posts only for those chosen, and 25 of those are published from the rules' reading, which no AI answer withdraws. The check proposed after the development part, keeping such posts as Drafts, would have to sit before the rules' sittings are published, not only in the Judgement.

**Every missed sitting** (run 1, 51 of 136; runs 2 and 3 alike; every miss of every run, with its cause, is in `eval/results/collection-c-held-out/missed.tsv`):

| Cause                                                                                 | Sittings | Posts                                                                                                                                             |
| ------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| The AI answered no event for an event                                                 | 14       | c-192 (5), c-108 (5): "LnL 학생만 신청가능", open only to the residence programme's students; c-105 (4), a career camp for international students |
| Read right, then held as a Draft by a production check                                | 12       | c-060, c-077, c-097, c-101, c-119, c-121, c-161, c-179, c-183                                                                                     |
| The day read without its time of day (a day alone is not published under this policy) | 11       | c-164 (5, a five-day week read as one day), c-179 (3), c-001, c-034, c-045                                                                        |
| The time read, but no Place named from the place line                                 | 8        | c-019, c-038, c-043, c-050, c-057, c-074 (three OGA Happy Hours at 152 CJ인터내셔널센터), c-112, c-152                                            |
| A period's daily hours read as the evening shows                                      | 3        | c-060                                                                                                                                             |
| Not read                                                                              | 2        | c-082 (published on another day), c-130                                                                                                           |
| Read by the rules at another Place                                                    | 1        | c-070                                                                                                                                             |

**Gold items that may be wrong, listed and not changed:**

- **c-082:** the post contradicts itself (일시 line 11-20; title 11-27).
- **c-108, c-192, c-179, c-183:** open only to LnL students. The gold counts them as events; "sittings only for those already chosen" could be read to cover them.
- **c-049:** marked borderline in its own note.

No person has checked the gold: two agent passes, a third reading and an agent audit on another model. The human check of 30 is prepared and not done.

### The prompt after the held-out read: a wording fix (2026-12-04)

A review of the product code found that the Judgement's instructions contradicted themselves. They defined an event as "a set time and place on campus", while the place rule asked for a null place when an event is only online or its place is not settled. The gold counts such notices as events: of set C's 164 events, 19 are online-only and 17 more have no settled place. The instructions now add: "An event held only online, or whose place is not settled yet, is still one: give its sessions with place null." `test/judgement-instructions.unit.test.ts` failed before the change and passes after it. The prompt hash goes from `e9c9256a9637` to `240535135647`.

**The held-out read above is of the prompt before this fix (hash `e9c9256a9637`).** The new prompt was first run on the development part, k = 3 (variants `A2-k1`…`A2-k3`, saved in `eval/results/collection-c-lab/`), against A's three runs of the old prompt. Same settings and scorer; development part, 60 posts:

| Measure                          | Old prompt (A, `e9c9256a9637`)  | New prompt (A2, `240535135647`) |
| -------------------------------- | ------------------------------- | ------------------------------- |
| ③ Found, per run (of 50)         | 37, 37, 40                      | 39, 41, 40                      |
| ③ Published right, per run       | 37/51, 37/51, 40/54 (0.73–0.74) | 39/51, 41/55, 40/52 (0.75–0.77) |
| Wrong sittings, per run          | 14, 14, 14                      | 12, 14, 12                      |
| ① Events recall, per run (of 47) | 46, 47, 46                      | 47, 46, 46                      |
| ① Events precision, per run      | 46/49, 47/50, 46/49             | 47/50, 46/49, 46/49             |
| pass^3 [95% CI]                  | 0.833 [0.72, 0.91]              | 0.850 [0.74, 0.92]              |
| pass@3                           | 0.850                           | 0.883                           |
| Latency p50 / p95, cost          | 4.4 s / 12.5 s, USD 0.092       | 3.9 s / 10.7 s, USD 0.091       |

No measure is worse. Posts whose published sittings changed in any run:

- **c-009** (an online-only course week): taken as an event in all three runs, not two of three. Nothing may be published from it, so ③ is unchanged; this is the case the fix is for.
- **c-031** (a recruiting talk and a consultation on one day, at 301): both sittings published in all three runs, not one of three.
- **c-104** (four lectures at 61): four sittings published in one run, not three in every run.
- **c-180** (a programme only for those chosen): its two wrong sittings published in one run, not all three.

c-031, c-104 and c-180 are neither online nor unplaced. Their changes are within the run-to-run spread the lab measured (up to 7 sittings between runs of one prompt). The development run cost USD 0.091.

### A second read of the held-out part with the merged prompt (2026-12-04)

The held-out read above is of the prompt before the wording fix; the product runs the prompt after it. So the same 140 held-out posts were read again, three runs, with the prompt as merged into 5.0/Main (hash `240535135647`), to give a figure for the prompt the product runs. **This is a second read of posts already read and analysed once, with a prompt changed after the first read; it is not a fresh test.** Nothing else differs: same model and route, the product's rules and checks as on 5.0/Main (`src/global-events` and `src/collection` unchanged since PR 1010's merge, c1e10d5a5), the same gold, the same scorer, `thresholds-c.yaml` unchanged. No prompt, rule, gold or threshold was changed after this read.

**How the one-line change came about.** A review of PR 1010's product code (2026-12-03 22:01 UTC, 25 minutes after the first held-out results were committed in eb6582725) pointed out that the event line ("a set time and place on campus") contradicted the place rule (null place for an online-only or unsettled event) and offered two fixes; the first was taken (1dc612ca0). **Was anything in the change chosen by looking at held-out results? No.** The review cites the code and the balance line of this file; the fix commit cites the development runs only. One input did span both parts: the reply counted the gold's online-only and unplaced events over all of set C (19 and 17 of 164), labels rather than system results.

Commands, from main-server with the OpenRouter key in the environment: `LAB_VARIANTS=held-out-merged-k1,held-out-merged-k2,held-out-merged-k3 LAB_BUDGET_USD=1 pnpm eval:collection:c-lab`, then `COURSE_PART=held-out COURSE_SETS="A (e9c9256a9637)=held-out-A-k1,held-out-A-k2,held-out-A-k3;merged (240535135647)=held-out-merged-k1,held-out-merged-k2,held-out-merged-k3" COURSE_OUT=collection-c-held-out-merged-course.md pnpm eval:collection:c-course`. The answers are in `eval/results/collection-c-held-out/held-out-merged-k<n>.json` and `.result.json`, beside the first read's files, which are unchanged; both reads' figures, per Source and efficiency are in `eval/results/collection-c-held-out-merged-course.md`. **Spent: USD 0.200**, 267 calls, none failed.

| Measure (Wilson 95%)       | First read, A (`e9c9256a9637`), k1 / k2 / k3                                 | Second read, merged (`240535135647`), k1 / k2 / k3                       | Threshold (ruled)       |
| -------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ----------------------- |
| ③ Published right          | 85/114 = 0.746 [0.66, 0.82]; 86/115 = 0.748 [0.66, 0.82]; 85/114 = 0.746     | 84/118 = 0.712 [0.62, 0.79]; 84/118 = 0.712; 85/114 = 0.746 [0.66, 0.82] | floor 0.95, target 0.98 |
| ③ Found                    | 85/136 = 0.625 [0.54, 0.70]; 86/136 = 0.632 [0.55, 0.71]; 85/136 = 0.625     | 84/136 = 0.618 [0.53, 0.70]; 84/136 = 0.618; 85/136 = 0.625 [0.54, 0.70] | floor 0.70, target 0.85 |
| ① Events recall            | 111/117 = 0.949 [0.89, 0.98]; 113/117 = 0.966; 112/117 = 0.957               | 113/117 = 0.966 [0.92, 0.99] in each run                                 | target 0.60             |
| ① Events precision         | 111/117 = 0.949 [0.89, 0.98]; 113/119 = 0.9496; 112/120 = 0.933 [0.87, 0.97] | 113/121 = 0.934 [0.88, 0.97] in each run                                 | floor 0.95              |
| pass^3 [95% CI]            | 0.757 [0.68, 0.82]                                                           | 0.743 [0.66, 0.81]                                                       | —                       |
| SNU Now: published right   | 0.938 [0.83, 0.98]; 0.939; 0.938                                             | 0.849 [0.73, 0.92]; 0.849; 0.938                                         | —                       |
| SNU Now: found (of 65)     | 45, 46, 45 (0.69–0.71)                                                       | 45, 45, 45 (0.692 [0.57, 0.79])                                          | —                       |
| extra.snu: published right | 0.606 [0.49, 0.71] in each run                                               | 0.600 [0.48, 0.71]; 0.600; 0.606                                         | —                       |
| extra.snu: found (of 71)   | 40, 40, 40 (0.563 [0.45, 0.67])                                              | 39, 39, 40 (0.55–0.56)                                                   | —                       |
| Latency p50 / p95, cost    | 4.1 s / 11.7 s, USD 0.197                                                    | 4.2 s / 11.3 s, USD 0.200                                                | —                       |

Met: events recall in every run of both reads; nothing else, in either read.

**Does the merged prompt differ from A beyond noise? No.** Every interval overlaps the other read's. Paired by post, no post is right in all three runs under the merged prompt and not under A; two are right in all three under A and not under the merged prompt: c-061 (below) and c-131, where one run held one of four yoga sittings as a Draft. The whole difference is c-061, a post the first read also judged an event in one run of three (A-k3, where a check held its sittings), and the second in two of three.

**Every wrong sitting of the second read** (34, 34 and 29 per run):

| Cause                                                     | k1  | k2  | k3  | Posts                                                 | Read by   |
| --------------------------------------------------------- | --- | --- | --- | ----------------------------------------------------- | --------- |
| A programme only for those chosen, published by the rules | 25  | 25  | 25  | c-167 (16), c-110 (6), c-159, c-172, c-199            | the rules |
| A programme only for those chosen, published by the AI    | 6   | 6   | 1   | c-061 (5: a CBT programme, "최종 참여자 선발"), c-049 | the AI    |
| A registration of those who already took part             | 1   | 1   | 1   | c-146                                                 | the rules |
| Another Place                                             | 1   | 1   | 1   | c-070                                                 | the rules |
| Another day (the post contradicts itself)                 | 1   | 1   | 1   | c-082                                                 | the AI    |

So 31, 31 and 26 of the wrong sittings come from programmes only for those chosen (26 of 29 in each run of the first read). The missed sittings are as in the first read (the found counts differ by at most two sittings per run).

## Fixes by cause and a fresh held-out part (2026-12-04)

**Which figures are test figures, and what was seen before them.** Only the fresh held-out part (c-201–c-300) was drawn for a test: it was drawn, labelled, audited and committed (ff4523a58, 16:25) before any product run read it, and read once, three runs. But fixes 2b and 3 (3b6016a82 and e34e4f87d, 17:42) were written after the freeze, by the same agent session that had built the fresh labels. That session had seen fresh-part material while writing them: the labellers' closing notes (which named c-211's "선정" beside 선착순, c-213's 양두석홀, and c-267, c-288 and c-294's "서울대학교 중앙도서관" read as 본관), the audit differences with the posts' selection lines (c-211 "신청 순서와 참여 대상 적합성을 고려해 선정", c-302, c-317, c-322, c-325, c-327), and the gold. 2b's "or their fit" was written with c-211's line in view; fix 3's commit cites "the new posts' labellers". **So the fresh figures are not a clean test of fixes 2b and 3**: they test fix 1 and the rest of the product, and 2b and 3 were shaped partly on what the fresh part holds. Fix 3 adds 4 found sittings on the fresh part (c-222, c-267, c-288, c-294, all 본관 in the gold) and none on the development part (c-193 is found without it too); without fix 3, found on the fresh part would be 45/66 = 0.682 and 44/66 = 0.667, **under the 0.70 floor**. A clean figure needs a third sample, drawn and frozen before it is seen. The first held-out part (the 140 posts of part `held-out`) has been read and analysed; the fixes were chosen knowing that its wrong sittings were mostly programmes for those chosen. Its figures with the fixed product are a **rerun on analysed posts, not a test**. The development figures are not test figures either.

### Causes, by size

|                 | First held-out read (A), per run                                                                                                  | Development part (merged prompt, 90 posts), per run                                                                                           |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Wrong sittings  | 29: 26 from programmes only for those chosen (25 published by the rules' reading), 3 others                                       | 24–33: c-157, c-160, c-180, c-305, c-306, c-307 (all chosen), c-329                                                                           |
| Missed sittings | 51: AI said no event 14, held by a check 12, day without its time 11, no Place named 8, period hours 3, not read 2, other Place 1 | 10–12: held by a check (c-137, a post whose weekday contradicts its date), no Place named (c-004, c-193, c-330), day without its time (c-011) |

### Fixes, each with a test that fails before it

1. **Fix 1, the rules leave a post whose participants are chosen to the Judgement** (06402bff2). `choosesParticipants` reads the labelling guide's definition in the post's text (a review of applications or fit, an interview, a screening, those who passed, a number to select; first come, a capacity, priority or a draw do not count); `ruleReading` then reads none of its sessions. `test/chosen-participants.unit.test.ts`, `test/rule-reading.unit.test.ts`.
2. **Fix 2, the Judgement's instructions define such a programme** (06402bff2), then **2b narrowed it** (prompt hash `00a1ec921f6f`): chosen only when the notice says how applicants are picked or who passed; a link sent to "대상자 선정 후", priority when too many apply, or first come leave it open. 2b was made because the development posts added below showed fix 2 turning such open sign-ups into no events. `test/judgement-instructions.unit.test.ts`.
3. **Fix 3, a building's name alone names its 본관** (the commit after 2b): "서울대학교 중앙도서관" names 62 중앙도서관 본관 when the Places hold only its halls, unless the text writes another hall (관정관); narrowed after review to texts whose rest is the campus, a floor or a room ("After review", below). `test/named-place.unit.test.ts`.

The miss causes on the first held-out part (checks, a day without its time, the AI's no-event on LnL-only posts) had no general fault on the development part to develop a fix on; they are left as they are. None of the fixes reads stored rows again: they apply to posts stored from now on, so nothing published is unpublished.

**Development part, before and after each fix** (k = 3, Haiku 5.5, the same route; `eval/results/collection-c-lab/`). The first 60 posts first, then all 90 with the 30 added below. Per run; Wilson 95% intervals on pass^3:

| Posts | Variant                                                  | Wrong sittings | ③ Found          | ③ Published right               | ① Events recall  | ① Events precision  | pass^3             |
| ----- | -------------------------------------------------------- | -------------- | ---------------- | ------------------------------- | ---------------- | ------------------- | ------------------ |
| 60    | before (A2, `240535135647`)                              | 12, 14, 12     | 39, 41, 40 of 50 | 0.765, 0.745, 0.769             | 47, 46, 46 of 47 | 47/50, 46/49, 46/49 | 0.850 [0.74, 0.92] |
| 60    | fix 1                                                    | 8, 12, 14      | 38, 41, 40       | 0.826, 0.774, 0.741             | 47, 46, 47       | 47/50, 46/49, 47/50 | 0.833 [0.72, 0.91] |
| 60    | fix 1 + 2                                                | 0, 0, 0        | 41, 40, 40       | 1.000                           | 44, 46, 46       | all right           | 0.900 [0.80, 0.95] |
| 90    | before (`before-k*`: merged prompt, rules without fix 1) | 33, 24, 31     | 50, 51, 52 of 62 | 50/83, 51/75, 52/83 (0.60–0.68) | 62, 63, 62 of 63 | 62/71, 63/71, 62/70 | 0.833 [0.74, 0.90] |
| 90    | fix 1 + 2 (`after-k*`)                                   | 0, 2, 0        | 49, 48, 48       | 49/49, 48/50, 48/48             | 55, 55, 55       | 55/56, 55/55, 55/55 | 0.900 [0.82, 0.95] |
| 90    | fix 1 + 2b (`after2-k*`)                                 | 5, 2, 0        | 52, 58, 51       | 52/57, 58/60, 51/51             | 62, 61, 62       | 62/64, 61/62, 62/62 | 0.900 [0.82, 0.95] |
| 90    | fix 1 + 2b + 3 (`after3-k*`), kept                       | 5, 0, 5        | 53, 53, 57       | 53/58, 53/53, 57/62             | 62, 61, 62       | 62/64, 61/62, 62/63 | 0.922 [0.85, 0.96] |

Kept: fixes 1, 2b and 3; fix 2's first wording is replaced by 2b. With all three, no measure is worse than before beyond one event in one run (recall 61 against 62–63), and wrong sittings fall from 24–33 to 0–5 per run. The 5 left are c-306, a programme whose participants are "선발" for balance, which the AI still takes as an event in two runs. Timed-out calls were asked again (`LAB_RETRY_FAILED=1`, or by hand for before-k1 and after2-k3, rescored with the code of their own step); fix2-k1 keeps its one timeout. Development spend: USD 0.76 in the saved answers, and about 0.03 more in calls discarded (fix2-k1's accidental re-asks with a later prompt, put back as first committed).

### The added posts (c-201–c-330)

Listed and drawn on 2026-12-04 by set C's rule, every key already in `posts.yaml` left out (the tools and their record: `.scratch/iteration-3/P05-join-or-recruit/collection-set-tools/set-c-fresh/README.md`). Seed 20261204, the same draw. **c-201–c-300, part `held-out-fresh`:** the first 50 SNU Now and 50 extra.snu pages of the draw (one extra.snu page redirected and was skipped). **c-301–c-330, part `development`:** later pages of the same orders whose text has a selection word (선발, 선정, 심사, 면접, 면담, 합격, screening, selected, interview), 15 per Source, so that the fixes could be developed on more than set C's four chosen-only development posts. Labelled by set C's process, the guide unchanged: two blind Opus 5.5 passes (`labels/c.first.fresh.yaml`, `labels/c.second.fresh.yaml`; isEvent 0.992, κ 0.983; session start 1.000, place 0.983, name 0.958), a third reading of the 9 items they differ on, two poster readings of the 4 items only a poster completes (`labels/c.*.fresh.posters.yaml`; they agree), and a blind audit by two Sonnet 5.5 agents: of 16 differences, 5 were borne out by the page and corrected (`audit-2026-12-04`: c-302, c-322, c-325, c-327 are open sign-ups as c-190 is; c-290 is the series' online page), and 11 were not (the audit did not read the posters of c-217, c-249, c-256; c-211 picks by fit; c-317's priority is only when full; c-206, c-213, c-269, c-285, c-309, c-329 by the guide's rules on ends, rooms and sub-times). No person has checked these labels.

### The fresh held-out read: the test figure

One read, three runs, with the product at the fixes (prompt `00a1ec921f6f`), after the freeze (ff4523a58), thresholds unchanged. `LAB_RETRY_FAILED=1 LAB_VARIANTS=held-out-fresh-k1,held-out-fresh-k2,held-out-fresh-k3 pnpm eval:collection:c-lab`, then `COURSE_PART=held-out-fresh pnpm eval:collection:c-course` (`eval/results/collection-c-held-out-fresh-course.md`). Spent USD 0.154; no call was asked again (`LAB_RETRY_FAILED=1` only re-asks a saved failure, and every call was answered on the first try); one post (extra PGM012002236) got an answer the product could not parse in every run, counted as no answer.

**Balance:** 100 posts; 55 should publish at least one sitting, 45 none (24 not events, 9 of them programmes for those chosen; 21 events with nothing publishable).

| Measure (Wilson 95%) | k1                           | k2            | k3                         | Threshold               | Met                                                       |
| -------------------- | ---------------------------- | ------------- | -------------------------- | ----------------------- | --------------------------------------------------------- |
| ③ Published right    | 49/63 = 0.778 [0.66, 0.86]   | 49/63 = 0.778 | 48/64 = 0.750 [0.63, 0.84] | floor 0.95              | no                                                        |
| ③ Found              | 49/66 = 0.742 [0.63, 0.83]   | 49/66 = 0.742 | 48/66 = 0.727 [0.61, 0.82] | floor 0.70, target 0.85 | floor only with fix 3 (0.667–0.682 without it); target no |
| ① Events recall      | 74/76 = 0.974 [0.91, 0.99]   | 74/76         | 74/76                      | target 0.60             | yes                                                       |
| ① Events precision   | 74/76 = 0.974 [0.91, 0.99]   | 74/76         | 74/76                      | floor 0.95              | yes                                                       |
| pass^3               | 0.850 [0.77, 0.91] (p 0.863) |               |                            | —                       | —                                                         |

Per Source: SNU Now published right 0.94 [0.80, 0.98], found 0.77–0.80 [0.62, 0.89]; extra.snu published right 0.56–0.60 [0.39, 0.75], found 0.667 [0.48, 0.81].

**What still fails on the fresh part.** Wrong sittings 14, 14, 16: c-300 gives 12, an overseas volunteer team's training and dispatch read by the rules from its table, sittings only for those who join, with no selection word the fix reads; c-211 1 (picked "by order and fit", which the AI still takes as an event); c-213 1 (another Place); c-267 2 in one run. Missed sittings (run 1, 17 of 66): no Place named 6 (c-208, c-213, c-247, c-274, c-282), held by a check 4 and not read 4 (c-234, c-237, c-254, c-261), another time or Place 1, a day without its time 1 (c-249), the AI's no event 1 (c-256, whose day and place are only in the poster).

### The first held-out part again with the fixes: a rerun on analysed posts, not a test

`LAB_RETRY_FAILED=1 LAB_VARIANTS=held-out-rerun-k1,held-out-rerun-k2,held-out-rerun-k3`, scored beside the two earlier reads in `eval/results/collection-c-held-out-rerun-course.md`. Spent USD 0.186; one post (extra PGM012002215) unparseable in every run.

| Measure (Wilson 95%)     | First read, A            | Second read, merged | Rerun with the fixes                       |
| ------------------------ | ------------------------ | ------------------- | ------------------------------------------ |
| ③ Published right        | 0.746–0.748 [0.66, 0.82] | 0.712–0.746         | 85/105, 85/105, 86/106 = 0.81 [0.72, 0.87] |
| ③ Found (of 136)         | 85, 86, 85               | 84, 84, 85          | 85, 85, 86 (0.63 [0.54, 0.71])             |
| ① Events recall (of 117) | 111, 113, 112            | 113 ×3              | 112 ×3 (0.957 [0.90, 0.98])                |
| ① Events precision       | 0.933–0.9496             | 113/121             | 112/115 = 0.974 [0.93, 0.99]               |
| Wrong sittings           | 29 ×3                    | 34, 34, 29          | 20 ×3                                      |
| pass^3                   | 0.757 [0.68, 0.82]       | 0.743 [0.66, 0.81]  | 0.786 [0.71, 0.85]                         |

Per Source in the rerun: SNU Now published right 0.957 [0.86, 0.99], extra.snu 0.690 [0.56, 0.79]. The 20 wrong sittings left: c-167 16 (the volunteer team of the same kind as c-300: rules read its table, no selection word), c-070, c-082, c-146, c-199 one each. Missed (run 1): held by a check 16, the AI's no event 15 (c-105, c-108, c-192, c-197), a day without its time 10, no Place named 7, not read 2, another Place 1.

**Limits.** Every label is an agent's; no person has checked them (the human check of 30 is still to be done). The fresh part is 100 posts, so its intervals are wide (published right ±0.10). The development additions were chosen for their selection words, so they over-represent that cause. The two posts like c-167 and c-300, teams whose sittings are only for members, are not caught by any fix here.

**Spend for this section:** about USD 0.79 development, 0.154 fresh read, 0.186 rerun; about USD 1.13 in all (the second held-out read above, 0.200, apart).

### After review: fix 3 and the selection signs narrowed (2026-12-04)

Review of PR 1023 found two faults, each confirmed by a test that failed before the change:

- **Fix 3 placed a room of 관정관 at 본관.** c-213's place "서울대 중앙도서관 양두석홀+YouTube" named 62 중앙도서관 본관, though 양두석홀 is in 관정관 (62-1; the gold, c-050 and c-310 agree). The bare name now stands for the 본관 only when the rest of the place is the campus, a floor or a room; anything else leaves it no Place, a Draft. On the fresh part that wrong sitting (c-213, one per run) is gone.
- **The selection signs read draws and numbered first come as a choice** ("추첨으로 30명 선발", "선착순 30명 선발", "선발방법: 추첨", "selected based on application order"). They are now taken out before the signs are looked for, unless a review of papers, an interview or a screening call follows them on the line, or an interview comes before them ("선발방법: 추첨 후 면접", "선발 방법: 선착순 및 면접", "selected by lottery after an interview", "After a short interview, participants will be selected by lottery" are still chosen; a contest's judging or a film screening after a draw is not; tests for each). This only moves posts between the rules and the Judgement; it publishes nothing by itself, and it reads none of set C's 330 posts differently from before (checked over `set-c.yaml`'s c-001–c-330), so no figure moves.
- **The per-Source rows of the course reports** now come from each run's published sittings, grouped by the post's key, so every run is grouped by one rule. Runs scored before 7bc5cda8f had grouped by id (`id <= 'c-100'`), which put c-301–c-330 under extra.snu; the regenerated `collection-c-course.md` shows `after3-k*` and `final-k*`, which are the same answers, with the same rows.

The figures above that depend on these were recomputed from the saved answers with the product as it now stands (variants `final-k*`, `held-out-fresh-final-k*`, `held-out-rerun-final-k*`, each a copy of the run it rescores). A post that now needs a Judgement it had no answer for was asked: one post per run on the first held-out part, none elsewhere.

| Part (k = 3)                                                        | Published right                                  | Found                                                 | Events recall / precision             | Wrong sittings                                     | pass^3                        |
| ------------------------------------------------------------------- | ------------------------------------------------ | ----------------------------------------------------- | ------------------------------------- | -------------------------------------------------- | ----------------------------- |
| Development, 90 (`final-k*`)                                        | 53/58, 53/53, 57/62                              | 53, 53, 57 of 62                                      | 62, 61, 62 of 63; 62/64, 61/62, 62/63 | 5, 0, 5 (c-306)                                    | 0.922 [0.85, 0.96], unchanged |
| Fresh held-out, 100 (`held-out-fresh-final-k*`)                     | 49/62 = 0.790 [0.67, 0.87], 49/62, 48/63 = 0.762 | 49, 49, 48 of 66 (0.727–0.742, with fix 3: see above) | 74/76 each                            | 13, 13, 15 (c-300 12, c-211 1, c-267 2 in one run) | 0.850 [0.77, 0.91], unchanged |
| First held-out, rerun on analysed posts (`held-out-rerun-final-k*`) | 84/104 = 0.808 [0.72, 0.87], 84/104, 85/105      | 84, 84, 85 of 136 (one fewer than before review)      | 112/117; 112/115                      | 20 each (c-167 16)                                 | 0.779 [0.70, 0.84], was 0.786 |

Per Source on the fresh part after review: SNU Now published right 0.969 [0.84, 0.99], found 0.77–0.80; extra.snu published right 0.56–0.60, found 0.667. Thresholds as before: published right misses its floor everywhere; found meets its floor on the fresh part only with fix 3, which was not a clean test (above).

## A failed Judgement, and a third held-out sample (2026-12-04)

### Why the answers for c-167 and c-300 could not be parsed, and what the product then did

Both are a team's recruitment whose table lists about twenty sittings (training, planning meetings, dispatch), all for those who join. Asked again with the product's call, c-300's answer stopped at the output limit (`finishReason: length`, 6,000 of 6,000 tokens, 1,356 of them reasoning) in the thirteenth of 21 sittings: each sitting quotes its table line twice, as `lines.start` and `lines.end`. The answer is then no JSON, and the Judgement fails. Meanwhile the step had already published the sittings the rules read of the table (`settleReadByRules` runs before and whatever the Judgement): so a post the model would have called no event, or could not answer, kept every sitting the rules read. The product's own limits were lower than the lab's: `JUDGEMENT_MAX_OUTPUT_TOKENS` 4,000 and `JUDGEMENT_TIMEOUT_MS` 60 s by default, against the lab's 6,000 and 120 s.

### Fixes 4 and 5, each with a test that fails before it (f6641d6bd)

- **Fix 4.** With automatic Judgement on, a post the Judgement reads is published by the rules only once its Judgement took it for an event (`holdsRulesReading`); called no event, or with no answer, the rules' sessions stay Drafts. `test/judgement-publication.integration.test.ts`: a rules-read post judged no event, and one whose answer is cut off, stay Drafts. With `DAY_ONLY_PUBLICATION` on (off by default and in infra), such a post keeps its days alone as Drafts too (found in review; `test/day-only-judged.integration.test.ts`). The eval reads this only for variants that ask for it (`holdsRules`), so earlier runs score as they were.
- **Fix 5.** The defaults become 12,000 tokens and 120 s; a notice of twenty sittings needs about 9,000. The lab now uses them. The same-event AI choice reads the same two settings, so its call gets them too, and both stale-claim windows (twice the time limit) go from 120 s to 240 s. Asked again within them, c-167 and c-300 both answered (no event, that time). `test/settings.unit.test.ts`.
- **Members-only teams with no selection word** (c-167, c-300) got no rule of their own: the guide already makes them no event, the prompt says "the recruitment … is not", and a sharper rule would risk open sign-ups whose sittings are also for those who signed up (c-329, the LnL Choir, an event in the gold). Fix 4 keeps them from publication whenever the model agrees.

On the development part (90 posts, `fix45-k*`), nothing changes beyond run-to-run spread: pass^3 0.900 [0.82, 0.95] (0.922 before), found 52, 51, 52 of 62 (53, 53, 57), wrong sittings 4, 5, 2 (5, 0, 5). The posts whose found sittings differ (c-137, c-104, c-075) differ between runs of one product too; none lost a sitting to the hold. The development part holds no post like c-167 or c-300.

### The third held-out sample (c-331–c-400): the test figure

Drawn just before fixes 4 and 5 were committed (f6641d6bd, 19:09 KST), when they were already written and tested: the lists were taken at 19:03 and the pages fetched 19:03–19:11, and labelling began after the commit. By the same rule (lists of 2026-12-04, every saved key left out, seed 20261205, the same draw): 35 SNU Now and 35 extra.snu pages, none skipped (`.scratch/iteration-3/P05-join-or-recruit/collection-set-tools/set-c-third/README.md`). Labelled by set C's process, the guide unchanged: two blind Opus 5.5 passes (`labels/c.*.third.yaml`; isEvent 70/70, κ 1.000; place 0.971), a third reading of the 2 items they differ on (places no row names, rule 8), two poster readings of the 7 items a poster completes (`labels/c.*.third.posters.yaml`; they agree but on c-394's "대운동장", settled none by rule 8), and a blind Sonnet 5.5 audit (3 differences, none borne out by the page). c-375, c-384 and c-385, which every reader called no event for "선발자에 한해 / 대상자 선정 후 ZOOM 링크", are events by set C's standing ruling on that wording (c-190, c-322, c-325). Frozen in ff6c56dc5, before any product run read it, and read once, three runs (`LAB_RETRY_FAILED=1 LAB_VARIANTS=held-out-3-k1,held-out-3-k2,held-out-3-k3`; no call failed, none asked again). The product read is that of f6641d6bd. Four product changes came after the sample was frozen (ff6c56dc5, 19:20), all from review. Three narrow the selection signs: 9c732fa01 (19:32), 259f22bc6 (21:51) and 27f49c4c6 (22:03). Each was checked with the sample in hand over all 400 posts of set C, c-331–c-400 included, and reads none of them differently. The fourth, 7cb8ed0dc (21:58), keeps a held post's days alone as Drafts. It acts only with `DAY_ONLY_PUBLICATION` on, which was off for this read, and the lab never runs that step (`settleDaysAlone`). So none of the four reads any of the 70 posts differently, checked from the post texts and the code with no model call, and the run stands for the product as merged. The read is a clean test of fixes 4 and 5. It tests none of the four later changes, which touch none of its posts. Spent USD 0.117.

**Balance:** 70 posts; 41 should publish at least one sitting, 29 none (13 not events, 4 of them programmes for those chosen; 16 events with nothing publishable).

| Measure (Wilson 95%) | k1                           | k2                         | k3                         | Threshold               | Met                             |
| -------------------- | ---------------------------- | -------------------------- | -------------------------- | ----------------------- | ------------------------------- |
| ③ Published right    | 40/48 = 0.833 [0.70, 0.91]   | 36/43 = 0.837 [0.70, 0.92] | 41/65 = 0.631 [0.51, 0.74] | floor 0.95              | no                              |
| ③ Found              | 40/53 = 0.755 [0.62, 0.85]   | 36/53 = 0.679 [0.55, 0.79] | 41/53 = 0.774 [0.64, 0.87] | floor 0.70, target 0.85 | floor in 2 of 3 runs; target no |
| ① Events recall      | 55/57 = 0.965                | 55/57 = 0.965              | 54/57 = 0.947              | target 0.60             | yes                             |
| ① Events precision   | 55/59 = 0.932                | 55/58 = 0.948              | 54/59 = 0.915              | floor 0.95              | no                              |
| pass^3               | 0.829 [0.72, 0.90] (p 0.848) |                            |                            | —                       | —                               |

Per Source: SNU Now published right 0.97–1.00, found 0.79–0.94; extra.snu published right 0.28–0.56, found 0.474 [0.27, 0.68].

**What still fails on it.** Wrong sittings 8, 7, 24: c-377 gives 6 in every run, a counselling group whose selection by phone interview only its poster says (the product reads no posters); c-392 16 in one run, a fixed team (the c-167 kind) the model took for an event that time; c-393 1 per run, picked "신청서 내용 바탕 직접 선발", which no sign reads; c-336 1. Missed (run 1, 13 of 53): not read on that day 5 (c-345, c-387, c-388), held by a check 4, no Place named 3, the model's no event 1.

### Both earlier held-out parts again: reruns on analysed posts, not tests

| Part, k = 3                                         | Published right                              | Found             | Wrong sittings | pass^3             |
| --------------------------------------------------- | -------------------------------------------- | ----------------- | -------------- | ------------------ |
| Fresh 100, after review (`held-out-fresh-final-k*`) | 0.762–0.790                                  | 48–49 of 66       | 13, 13, 15     | 0.850 [0.77, 0.91] |
| Fresh 100, fixes 4–5 (`held-out-fresh-rerun-k*`)    | 48/50 = 0.960, 47/63 = 0.746, 48/63 = 0.762  | 48, 47, 48        | 2, 16, 15      | 0.810 [0.72, 0.87] |
| First 140, after review (`held-out-rerun-final-k*`) | 0.808                                        | 84, 84, 85 of 136 | 20 each        | 0.779 [0.70, 0.84] |
| First 140, fixes 4–5 (`held-out-rerun2-k*`)         | 85/89 = 0.955, 85/105 = 0.810, 85/89 = 0.955 | 85 each           | 4, 20, 4       | 0.779 [0.70, 0.84] |

Fix 4 holds a team's table whenever the model calls the post no event: c-167 in two runs of three, c-300 in one. When the model takes it for an event, the rules' sittings are published as before (c-300 in two runs). Answers were cut off in no run. Spent USD 0.165 and 0.200.

**Spend for this section:** USD 0.142 development, 0.117 third read, 0.365 reruns, about 0.02 in two diagnostic calls; about USD 0.64.

**Limits.** The third sample is 70 posts: intervals are wide (published right ±0.11). Every label is an agent's; no person has checked them. Published right on extra.snu stays far under the floor on every part, mostly from programmes for those chosen or teams for those who join that the text does not say so plainly.

## Set D: same-event pairs from set C

(`set-d.yaml`, 2026-12-03): 115 pairs of posts that announce an event, drawn from fixed pools with the seed 20261203 (`set-c/pairs.mjs`): every pair linked by a body link (2), every pair with a sitting on the same day at the same Place (35), every same-day pair with similar titles (title-bigram Dice ≥ 0.3; 3 more), then series rounds that look alike on other days (35), same-day pairs across Sources (25) and within one Source (15). Labelled as set C is, by agents: `labels/d.first.yaml`, `labels/d.second.yaml` (each pass three agents over about 38 pairs, quoting the evidence), and `labels/d.gold.yaml`. The passes agree on all 115 (κ 1.000), so no third reading was needed. **Only 6 pairs are the same event** (5%): the two body links (178760 → `PGM012002417`, 178520 → `PGM012002409`), two LnL student-only ↔ OpenLnL classes at the same time and room, the 9/18 corner within the Major Universe week, and an OpenLnL 9/14 talk posted twice. Set C, a random draw of 200 posts from two Sources over three months, holds too few true pairs to measure the same-event step on its own. More can come from production's stored `snu_events` posts against the extra.snu programmes of the same weeks (the body links and the shared titles of a week), and set B's 43 true pairs remain; nothing was fetched for this yet.
