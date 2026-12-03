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
- **The gold file**, `labels/c.gold.yaml`: an item both passes agree on is the first pass's (`settledBy: agreement`, 154 left), the third reading's where they differ (`third-reading`, 4 left), 29 corrected by the audit below (`audit-2026-12-03`), the poster reading where there is one, 12 changed by the user's rulings below (`ruling-2026-12-03`; c-100, one of the span items, was changed again by the audit), and one item `ruled` by a rule given for it: c-137 is the exhibition week 9/14–9/18 09:00–18:00 its body describes, though its title and poster name only that page's 9/18 corner. No item is `needsHuman` since the audit. 9 items are `irregular`.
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
| SNU Now   | 38/136 [0.21, 0.36] | 37/38 [0.87, 1.00] | 38/38 [0.91, 1.00] | 37/38 [0.87, 1.00] | 37/38 [0.87, 1.00] | 2        | 36/94 [0.29, 0.48]             |
| extra.snu | 1/146 [0.00, 0.04]  | 1/1 [0.21, 1.00]   | 1/1 [0.21, 1.00]   | 1/1 [0.21, 1.00]   | 1/1 [0.21, 1.00]   | 25       | 1/70 [0.00, 0.08]              |
| Both      | 39/282 [0.10, 0.18] | 38/39 [0.87, 1.00] | 39/39 [0.91, 1.00] | 38/39 [0.87, 1.00] | 38/39 [0.87, 1.00] | 27       | 37/164 [0.17, 0.30]            |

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

`thresholds-c.yaml` is a draft. Every value is `proposed`, with its reasoning, for the user to rule on before any model runs on the held-out part.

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

The user asked for the gold to be checked again by other agents under the same criteria. **Method:** four agents on a different model (Fable 5.2) each read 50 posts blind, wrote their own labels, and only then compared them with `c.gold.yaml`. **Result:** their blind answer equalled the gold in every field for 168 of 200 posts. Their confident errors were in `isEvent` (5), place (1), name (16) and `irregular` (1); none in a date, a time, the number of sittings, a period or `online`. Every correction was checked against the saved page before it was made (`set-c/audit.mjs`), and each changed item says `settledBy: audit-2026-12-03` with the reason in its note. The first files are unchanged. **No person has checked the set.**

- **Not events** (the body says participants are chosen): c-110 ("전화 사전면담 … 선정합니다"), c-157 ("pre-screening … Participation depends on the program's fit"), c-159 and c-172 ("선착순 선발이 아닌 … 직접선발 방식으로 최종 참여자 … 선정"), c-160 ("phone screening … will be selected"); and c-170, which gives only a span and the weekday of its title, like its siblings.
- **An event:** c-100, an exhibition open every day of the dates it writes (12-04..12-19, `62-1 중앙도서관 관정관`). The span ruling is for programmes whose gathering days are unknown.
- **Place:** c-068, "인문관 6동" is building number 6, `6 인문관5` (c-094 has the same room and that row).
- **Date:** c-191, 10/28: the title, the table row and the 활동기간 agree; the body's 10/21 is the day sign-up closes. Still `irregular`, no longer `needsHuman`.
- **Start:** c-024 (14:00) and c-041 (15:00): a sitting starts at its 일시 line's time, not at registration.
- **Names:** null for 13 single sittings whose title already says the name (c-007, c-023, c-029, c-035, c-042, c-045, c-102, c-114, c-122, c-124, c-156, c-162, c-193); added from the table's 강좌명 for c-104 and from the poster for c-105. **Kept against the audit**, because the page's title does not say the name: c-053 ("〈AI와 젠더〉 집중짐담회 3강 개최 안내"), c-054, c-056 and c-087; and c-003, whose title is cut.
- **Other:** c-006 is `irregular` (two classes to choose from at the same time); c-177 and c-190 keep the place as written in `placeText` ("온라인(via Zoom)", "ZOOM을 활용한 비대면").
- **The guide** says the sharper event rule (not an event only when the body says participants are chosen; the table's 선정방법 alone decides nothing, as `직접선발` appears on 36 open classes; a quota, first come, priority or a lottery is still an event), that a dated exhibition is an event, that "N동" is the building number, that the title and table win when they agree against the body, and that a sitting starts at its 일시 line.
- **Left open**, for a person: c-103, c-106 and c-147 (sign-up dated after the sittings), c-108 and c-113 (for residents only), c-002 and c-084 (the 콘서트홀: which 예술관 row), c-070 (베리타스홀: 125 or 125-1), c-009 (which courses are online).

## The lab: how to use the AI (2026-12-03)

Asked for by the user: compare as many ways of using the AI as is useful (one prompt, tools, other methods) and choose one. **On the development part only** (60 posts; the Judgement is asked for the 43 the rules do not fully read); the held-out part is read by no evaluated model. Set A gave the worked examples and nothing of set C did. `c-lab.run.ts` with `c-lab.ts`, `c-lab-prompts.ts` and `c-lab-report.ts` (`pnpm eval:collection:c-lab`, LAB_VARIANTS, LAB_BUDGET_USD); every answer is in `eval/results/collection-c-lab/` and a rerun reads it back. Each variant reads a post as the product does (the rules first, then the Judgement where they miss) and goes through the production checks; it changes only what the model is asked, except C, whose named Place the code accepts only when the quoted place line writes that Place's number or name. **Scored on product head f021c4783** (`claude/collection-rules-3d8089`, with P05-127 to P05-133: titles, names and periods in the answer, one event per open day, place wordings, approximate ends, posts naming more days; its prompt holds the event criterion) **and the gold after the audit (dd5625415)**. The first runs, on the head before P05-131 and with the old base prompt, are kept in `collection-c-lab/p0/`. **Spent: USD 2.96 of the USD 15 cap**, through OpenRouter.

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

## Set D: same-event pairs from set C

(`set-d.yaml`, 2026-12-03): 115 pairs of posts that announce an event, drawn from fixed pools with the seed 20261203 (`set-c/pairs.mjs`): every pair linked by a body link (2), every pair with a sitting on the same day at the same Place (35), every same-day pair with similar titles (title-bigram Dice ≥ 0.3; 3 more), then series rounds that look alike on other days (35), same-day pairs across Sources (25) and within one Source (15). Labelled as set C is, by agents: `labels/d.first.yaml`, `labels/d.second.yaml` (each pass three agents over about 38 pairs, quoting the evidence), and `labels/d.gold.yaml`. The passes agree on all 115 (κ 1.000), so no third reading was needed. **Only 6 pairs are the same event** (5%): the two body links (178760 → `PGM012002417`, 178520 → `PGM012002409`), two LnL student-only ↔ OpenLnL classes at the same time and room, the 9/18 corner within the Major Universe week, and an OpenLnL 9/14 talk posted twice. Set C, a random draw of 200 posts from two Sources over three months, holds too few true pairs to measure the same-event step on its own. More can come from production's stored `snu_events` posts against the extra.snu programmes of the same weeks (the body links and the shared titles of a week), and set B's 43 true pairs remain; nothing was fetched for this yet.
