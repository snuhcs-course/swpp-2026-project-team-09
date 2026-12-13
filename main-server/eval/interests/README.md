# Interest fit

How well the app finds the events and recruiting 파티 that fit a User's interests: what it marks on the map, tells by
notification and answers through the Assistant. Today one AI call gives each published event or recruiting Quest one to
five free topic words, a User's hashtags and watched interests are read the same way, and a match is an equal topic
(`src/interests/`). This folder holds a fixed set, its labels, the scorer and the comparison of today's way with the
ways a fixed list of topics would allow.

**The labels are made by agents, not by people, and no person has checked them yet. The 파티 posts are written for
this set, not collected. The thresholds were ruled on 2026-12-04, before the held-out parts were read once, that day,
by the methods the ruling named (commit `0e988bb00`).**

## The list

One list of 22 interest topics shared by events and 파티 (`src/interests/list.ts`; first written in `topics.yaml`,
which moved there with the same names and meanings), approved by the user on 2026-12-03 ("22개로
정하고"). An agent proposed it after two labelling agents read all 200 posts of set C (`../collection/SET-C.md`) and
the app's 파티 kinds (the party form, the mock boards in `mobile/src/api/mock/data/boards.ts`, the demo data). The
meanings of 운동 and 밥·맛집 were widened on writing to name the gym, watching a match and drinking, which the 파티
kinds showed. Twenty free words a User might type instead (`words.yaml`) are scored as interests of their own.

## The sets

- **Events** (`events.yaml`): the 170 posts of set C whose gold says they announce an event (branch
  `claude/collection-set-2-151e0d`, commit `e35f83f4d`, which `5.0/Main` will get with PR 1004). Set C's split is kept:
  49 development, 121 held out. The text is what the topics step reads of a published event: the title and the
  description the worker's parser reads from the saved page (`../collection/read-post.ts`).
- **파티** (`parties.yaml`): 60 posts written for this set by one agent; the mix of kinds and the manner follow a reading
  of about 85 titles on a campus community's boards on 2026-12-03; no text was copied. Kinds: meals and drinks 12,
  studying 6, going to a campus event together 6, game 5, sport 5, hobby 5, karaoke 4, film 4, match 3, gym 3,
  exhibition 3, travel 2, taxi 2. Short titles in campus slang, a few long and tidy, a few with typos. The model reads a
  post's title and description, as the topics step reads a Quest; the labellers also saw its place and time. 20 for
  development, drawn with the seed 20261203 (mulberry32, Fisher–Yates over the ids), 40 held out.
- **Interests:** each item is labelled against all 42 interests: 7,140 event cells and 2,520 파티 cells.
- **Frozen** at commit `a9ebb9c2b` (2026-12-03). After it, cases are only added, never changed: a new case or interest is
  a new row, labelled the same way, and the report names the commit it ran on.

## Labels

- **Guide:** `GUIDE.md`. A cell **fits** when a student who named the interest would be glad to be told of the item:
  it is mainly about the interest, or a large, plain part of it is. **Does not fit** when the interest is only named in
  passing, or is only the venue, the organiser, the audience or a free extra. **Unclear** only for a real split, which
  the scoring leaves out and counts. A free word is read in its plain sense: 축구 fits football only, not badminton.
  Each fits or unclear cell quotes the words that decide it.
- **Passes:** two passes of Claude agents (Opus 5.5), each working alone from the guide: events in two halves per
  pass (four agents), 파티 one agent per pass. `labels/*.first.yaml` and `labels/*.second.yaml` are kept as written
  (reformatted only by Prettier). A third agent read every cell the passes differ on, with the whole item
  (`settled` in the gold). The gold, `labels/*.gold.yaml`, is the first pass where both agree.
- **Agreement** (all three verdicts; positive agreement = 2·both fit / (fits of one + fits of the other)). Both passes
  are the same model with the same guide, so this says less than two people's agreement would:

  | Cells          | N     | Agree | κ     | Positive agreement | Differences, settled by the third reading |
  | -------------- | ----- | ----- | ----- | ------------------ | ----------------------------------------- |
  | Events, topics | 3,740 | 0.994 | 0.942 | 0.966              |                                           |
  | Events, words  | 3,400 | 0.998 | 0.921 | 1.000              |                                           |
  | Events, all    | 7,140 | 0.996 | 0.939 | 0.972              | 30: 10 fits, 13 do not, 7 unclear         |
  | 파티, topics   | 1,320 | 0.999 | 0.983 | 0.981              |                                           |
  | 파티, words    | 1,200 | 0.996 | 0.906 | 0.894              |                                           |
  | 파티, all      | 2,520 | 0.997 | 0.958 | 0.955              | 7: 6 fits, 1 unclear                      |

- **The gold holds:** events 200 fits and 50 unclear cells; 파티 80 fits and 7 unclear. **No list topic fits 25 of
  the 170 events** (welcomes, some symposia and ceremonies) **and 13 of the 60 파티**: karaoke, films, shared taxis,
  travel and some drinks. Those 파티 fit only free words such as 노래방 or 영화. The gold gives them no list topic;
  the model often gives them a broad one, such as 공연·음악 or 친목·축제 (`results/2026-12-04-held-out.md`).

### Calibrating the agents' labels

The course says LLM judges are biased and are to be calibrated with human labels (W8-1 p30). `calibration/sheet.yaml`
holds 40 cells drawn with the seed 20261203: 10 that fit and 10 that do not in the gold, for each of the events and the
파티, shuffled so the order hides which is which. A person reads `GUIDE.md` and writes `person:` on each cell, which
takes under an hour. `pnpm eval:interests:calibration` prints their agreement with the gold, overall and by the gold's
verdict, and lists the cells they differ on. The cells that do not fit were drawn at random, so most are easy, and
their agreement says little. Nobody has been asked yet.

## The metric

For each interest and each method: of the items shown, the share that fits (**precision**), and of the items that fit,
the share shown (**recall**). Cells the gold calls unclear are left out and counted. Figures are pooled over the cells
of all interests (micro) and also averaged over interests (macro). They are reported separately for list topics and
free words, over events, 파티 and both. Each figure is an estimate with a 95% Wilson interval and its N, the cells of
one run (`score.ts`, `report.ts`).

## Methods

All methods run on the development parts: 49 events and 20 파티. Today, the list and score ≥ 60 also ran once on the
held-out parts. They use the server's model,
`anthropic/claude-haiku-5.5` through OpenRouter, with the server's limits. Each model method runs **k = 3** times.

- **today:** the product's free-topic reading as it was before the list, `askForTopics`, kept unchanged in
  `today.ts`. Items are read one at a time
  in a fixed shuffled order, each given the topics in use so far, most used first. The interests are read after all
  items, and a match is an equal topic.
- **list** (the fixed list; "(a)" in the request): the product's own `listTopicsOfItem` and `listTopicsOfWords`
  (`src/interests/topics.ts`). One call per item chooses zero to three list topics. A list topic
  matches itself. A free word is mapped by one call to one or two list topics, and a match is a shared topic.
- **judge** ("(b)"): one call per item answers which of the 42 interests fit.
- **score ≥ T** ("(c)"): one call per item scores each of the 42 interests from 0 to 100. An interest is shown when its
  score is at least T. T was chosen on the development parts as the best F1.
- **embed ≥ T:** the cosine between OpenRouter `openai/text-embedding-3-small` embeddings of the item and of the
  interest (a list topic as its name and meaning, a word as typed). The project's OpenRouter key reaches it, at USD
  0.02 per million tokens. One run, since it does not vary.

The prompts of judge and score are in `methods.ts`; those of the list are the product's. They moved from `methods.ts`
to `src/interests/topics.ts` after the held-out read, unchanged: every request of the list method over the 60 파티, the
20 words and two extra texts, recorded with a stand-in model, was the same from both, prompts and options.

## Results: held-out parts, 2026-12-04, commit `0e988bb00`

Read once, k = 3, with the development run's model, settings and prompts, by the three methods `thresholds.yaml` names:
today, the list and score ≥ 60, with 60 fixed from the development parts. 121 events and 40 파티. Full report and
failure analysis: `results/2026-12-04-held-out.md`. Raw answers: `results/held-out/*.json`.

| Method     | Items  | Topics: precision       | Topics: recall          | Words: precision        | Words: recall          |
| ---------- | ------ | ----------------------- | ----------------------- | ----------------------- | ---------------------- |
| today      | events | 0.47 [0.40, 0.55] N=166 | 0.66 [0.57, 0.74] N=120 | 0.15 [0.10, 0.23] N=106 | 0.78 [0.58, 0.92] N=20 |
| today      | 파티   | 0.45 [0.34, 0.57] N=66  | 0.80 [0.66, 0.91] N=37  | 0.29 [0.18, 0.43] N=48  | 0.93 [0.70, 0.99] N=15 |
| today      | both   | 0.47 [0.40, 0.53] N=232 | 0.69 [0.61, 0.76] N=157 | 0.19 [0.14, 0.26] N=154 | 0.85 [0.71, 0.94] N=35 |
| list       | events | 0.75 [0.67, 0.81] N=155 | 0.97 [0.92, 0.99] N=120 | 0.10 [0.06, 0.15] N=203 | 1.00 [0.84, 1.00] N=20 |
| list       | 파티   | 0.76 [0.63, 0.87] N=48  | 0.99 [0.91, 1.00] N=37  | 0.21 [0.13, 0.33] N=62  | 0.87 [0.62, 0.96] N=15 |
| list       | both   | 0.75 [0.69, 0.81] N=203 | 0.97 [0.94, 0.99] N=157 | 0.12 [0.09, 0.17] N=265 | 0.94 [0.81, 0.98] N=35 |
| score ≥ 60 | events | 0.97 [0.92, 0.99] N=103 | 0.83 [0.76, 0.89] N=120 | 0.83 [0.60, 0.92] N=21  | 0.87 [0.64, 0.95] N=20 |
| score ≥ 60 | 파티   | 0.96 [0.81, 0.98] N=35  | 0.90 [0.75, 0.96] N=37  | 0.89 [0.70, 0.99] N=15  | 0.91 [0.70, 0.99] N=15 |
| score ≥ 60 | both   | 0.97 [0.93, 0.99] N=137 | 0.85 [0.78, 0.90] N=157 | 0.85 [0.71, 0.94] N=36  | 0.89 [0.74, 0.95] N=35 |

| Method     | pass^3, all cells | pass^3, cells that fit | Posts shown alike in 3 runs |
| ---------- | ----------------- | ---------------------- | --------------------------- |
| today      | 0.91              | 0.57                   | 0.10                        |
| list       | 0.95              | 0.95                   | 0.73                        |
| score ≥ 60 | 0.99              | 0.79                   | 0.75                        |

**Against the ruled thresholds** (both kinds of item):

- **score ≥ 60** reaches every target.
- **list** reaches the topic floors (precision 0.75, floor 0.70; recall 0.97, target 0.80) and the words' recall
  target (0.94). Its words' precision, 0.12, is below the floor; the ruling does not hold the list to that floor.
- **today** is below the topics' and the words' precision floors.

The held-out figures are within the development intervals for the list and the score; the list's word precision is
lower (0.12 against 0.20), since more held-out 파티 fall under broad topics such as 친목·축제 and 공연·음악.

**Spend:** USD 0.56 by the run's own count (today 0.10, list 0.12, score 0.34), 1,635 calls, none failed. The budget
was USD 3.

## Results: development parts, 2026-12-04, commit `00378b482`

Full report: `results/2026-12-04-development.md`. Raw answers: `results/*.json`, every call with what the model
answered, its tokens and its time. The embeddings are left out: they are 3 MB of vectors, and a rerun makes them again
for USD 0.001.

| Method      | Topics: precision       | Topics: recall         | Words: precision        | Words: recall          | pass^3, all cells | pass^3, cells that fit | Posts the same in 3 runs |
| ----------- | ----------------------- | ---------------------- | ----------------------- | ---------------------- | ----------------- | ---------------------- | ------------------------ |
| today       | 0.46 [0.36, 0.58] N=81  | 0.57 [0.46, 0.69] N=66 | 0.18 [0.12, 0.27] N=104 | 0.86 [0.67, 0.95] N=22 | 0.90              | 0.47                   | 0.12                     |
| list        | 0.75 [0.66, 0.83] N=86  | 0.98 [0.92, 1.00] N=66 | 0.20 [0.14, 0.29] N=104 | 0.95 [0.78, 0.99] N=22 | 0.95              | 0.97                   | 0.58                     |
| judge       | 0.84 [0.75, 0.91] N=77  | 0.99 [0.92, 1.00] N=66 | 0.84 [0.66, 0.94] N=26  | 1.00 [0.85, 1.00] N=22 | 0.99              | 0.98                   | 0.72                     |
| score ≥ 60  | 0.98 [0.91, 1.00] N=59  | 0.88 [0.78, 0.94] N=66 | 0.97 [0.85, 1.00] N=22  | 0.98 [0.85, 1.00] N=22 | 0.99              | 0.84                   | 0.74                     |
| embed ≥ 0.3 | 0.36 [0.28, 0.44] N=129 | 0.70 [0.58, 0.79] N=66 | 0.54 [0.35, 0.72] N=24  | 0.59 [0.39, 0.77] N=22 | (one run)         |                        |                          |

**The score's threshold, pooled over 3 runs:**

| Score ≥ | Share shown that fits | Share of fitting posts shown | Events shown a week, one interest | 파티 shown of 10 |
| ------- | --------------------- | ---------------------------- | --------------------------------- | ---------------- |
| 40      | 0.73                  | 0.99                         | 2.2                               | 0.5              |
| 50      | 0.85                  | 0.97                         | 1.8                               | 0.4              |
| **60**  | **0.98**              | **0.91**                     | **1.5**                           | **0.3**          |
| 70      | 0.99                  | 0.83                         | 1.2                               | 0.3              |
| 80      | 1.00                  | 0.75                         | 1.0                               | 0.3              |

**The volume:** about 50 events a week. SNU Now listed 243 posts over about six weeks, nine in ten of them events,
and extra.snu had 48 new programmes in about five weeks (`../collection/SET-C.md`). "Events a week" is the share of
development events shown for one interest, times 50, averaged over the 42 interests. The 파티 volume is unknown,
because production data is not read, so 파티 are given per 10 posted.

**Efficiency per item reading** (tokens counted on the calls that recorded them):

| Method | Calls | USD   | Input tokens | Output tokens | p50 ms | p95 ms |
| ------ | ----- | ----- | ------------ | ------------- | ------ | ------ |
| today  | 333   | 0.047 | 1,175        | 86            | 1,313  | 2,715  |
| list   | 267   | 0.051 | 1,409        | 158           | 1,844  | 3,412  |
| judge  | 207   | 0.067 | 1,665        | 314           | 2,579  | 4,445  |
| score  | 207   | 0.146 | 1,744        | 1,065         | 5,202  | 6,880  |
| embed  | 111   | 0.001 | 289          | 0             | 25     | 25     |

**Spend:** USD 0.42 by the run's own count, at OpenRouter's listed price for Haiku 5.5 (USD 0.10 and 0.50 per million
input and output tokens). That count includes the first version of the score. Over the same time the key's spend rose
USD 0.64, and other sessions share that key. The budget was USD 5.

### What it says

- **Today's free topics miss and mislead:** topics precision 0.46 and recall 0.57. A post keeps the same topics over
  three runs in only 3% of cases, because each reading sees a different list of topics in use. A cell that fits is
  shown in all three runs only 47% of the time, so posts flicker in and out of a User's map.
- **The fixed list fixes most of that.** Topics recall rises to 0.98 and precision to 0.75, and 97% of fitting cells
  are shown in every run. **The cost of a typed word matched through the list is its precision, 0.20.** 축구 maps to
  운동 and is shown every 운동 item (0.18), and 요가 gets 0.15. The user accepted broad matches ("어차피 추천이니까"),
  so this precision measures how broad, not a fault.
- **The model judging fit directly is best on both kinds of interest.** Judge yes/no reaches 0.84 / 0.99. Score ≥ 60
  reaches 0.98 / 0.88 on topics and 0.97 / 0.98 on words. Both are steady (pass^3 0.99 over all cells).
- **Embeddings do not separate fit from kin.** At the best threshold, 0.3, precision is 0.36 on topics. Cosines of
  short Korean posts sit in a narrow band (0.2–0.45), so no single number works.

### Which rule to ship (simplest first)

1. **The list** (each post gets zero to three list topics, a typed word is mapped to one or two). It is the simplest
   and cheapest, one call per post as today. It is steady, and its topics are the ones the user approved. Its
   precision for typed words is low by design.
2. **"적합도 60점 이상이면 추천"** (score ≥ 60). This is the one-number rule the user asked for, and the best figures
   here. It costs about twice as many tokens per post and five seconds per call. It must score every interest in
   use: one call per post against all of them, plus each new interest against every live post.

**Recommendation on the development parts:** the list for the map and the notifications, and the score behind it for
typed words once the held-out parts confirm 60. If only one rule is to be stated, it is score ≥ 60. The held-out read
above confirms 60.

The score's prompt shares the guide's wording ("the venue, the organiser, the audience or a free extra"), and the
labels come from the same model family. Its lead may partly be agreement between Claude agents rather than fit to
students. The held-out read does not test this, since its labels come from the same agents; the calibration sheet
does.

### Failure analysis

- **Score, first version (`results/score-v1.json`):** it asked for a bare list of 42 scores in order. 52 of the 207
  answers (25%) had 43 or 44 scores and were thrown out, which capped recall near 0.66. Each score now names its
  interest's number (commit `00378b482`). All 207 answers are now valid.
- **Repricing:** `pricesOf` (`../cost.ts`) fell back to its placeholder price, USD 5 and 25 per million tokens, during
  the first runs, so the first answers' costs were written 50 times too high. They were divided by 50 and marked
  `costNote`. The run now prices from OpenRouter's listed rate, written in `interests.run.ts`. The fallback is a fault
  of the shared cost helper and is left as a follow-up.
- **The list's and the judge's false positives** fall at the guide's boundaries. International academic symposia get
  외국어·교류 and 논문·연구 (c-011, c-022, c-081, in every run). Drinks get 친목·축제, and meals with drinks get
  밥·맛집 where the gold calls them only one of the two (p-034, p-041, p-054). The guide is strict on these, and a
  person may rule otherwise: the calibration sheet will show which.
- **Topics with no development cell that fits:** 경제·금융, 외국어·교류 and 게임, and the words 코테, 등산, 주식,
  반도체, 재즈, 영어 and 보드게임. Their recall is undefined, and the held-out parts are needed for them.

## Thresholds

`thresholds.yaml` was committed before any result (commit `a9ebb9c2b`) and ruled on 2026-12-04 before any held-out
call (commit `89739c472`): as proposed, with one exception, written before the read. Topics: precision floor 0.70
(target 0.85), recall 0.60 (0.80). Words: precision 0.60 (0.80), recall 0.60 (0.80). The list is not held to the
words' precision floor: a word mapped to a list topic is shown everything of that topic, and broad matches are
accepted for typed words. Its value is still reported. The held-out read covers today, the list and score ≥ 60.

On the development parts, score ≥ 60 reached every target, judge every floor and three targets, the list the topic
floors but not the words' precision floor, and today and embed fell below floors. The held-out results are above.

## How this follows the course

- **Non-determinism** (W8-1 p33, W11-2 p45): each model method runs k = 3 times. Per cell the report gives p (the mean
  share of runs right), pass@3 (right in at least one run) and pass^3 (right in all three), and the share of posts
  whose answer and whose topics are the same in all runs. **pass^3 is the one that matters:** a post must not flicker
  in and out of a User's map.
- **Assertions** (TDG p3): every case is a labelled cell, fits or does not fit. The scores are per-topic precision and
  recall, not exact string matching. Unclear cells are left out and counted.
- **Balance** (W8-1 p36): the per-interest table in the report counts, for each topic and word, the cells that fit,
  do not fit and are unclear. Fit cells are few (88 of 2,882 judged development cells), so the report gives pass^3 for
  fitting cells apart.
- **Settings and command** (TDG p3): `pnpm eval:interests` in `main-server`, with `OPENROUTER_API_KEY` set.
  - Model: `anthropic/claude-haiku-5.5` through OpenRouter, at the provider's defaults for temperature and top-p, with
    no seed, as the server passes none.
  - Limits: at most 4,000 output tokens, 30 s per call.
  - Prompts: the report names the git blobs of `src/interests/topics.ts` and `methods.ts`.
  - Budget: `INTERESTS_BUDGET_USD`, USD 5 by default. A rerun reads saved answers and costs nothing.
- **Efficiency** (W8-1 p28): calls, tokens, cost and p50/p95 latency per item reading, in the table above.
- **Figures** (W11-1 p49): every precision and recall has its estimate, 95% Wilson interval, N and conditions (model,
  part, runs). The intervals are drawn on one run's cells. The three runs are not independent, so the intervals are
  not narrowed by them.
- **Raw answers** (W8-1 p29): `results/*.json` keep every call's answer as the model gave it, its failure, tokens,
  time and cost.
- **Provenance and its limit** (W8-1 p30): the labels are by agents and the 파티 are written, both said above. A
  seeded calibration sheet and its scorer are ready for a person.
- **Freeze** (TDG p3): commit `a9ebb9c2b`. Cases are only added after it.
- **Thresholds, results, failures:** the thresholds were written before results and ruled before the held-out read.
  The results above carry date and commit. The failure analyses say what changed and what misses; nothing was changed
  after the held-out read.
- **What this metric cannot show** (W11-2 p43): whether better matching makes Users join more events or 파티 would
  need an A/B test, which a student beta of a few dozen Users cannot power. This metric measures the matching only.

## Running

- `pnpm eval:interests`: the run on the development parts. It needs the worker's parsers (`pnpm install` in
  `worker-server`) and `OPENROUTER_API_KEY`. Answers are saved in `../results/interests/` (ignored by git). Copy what
  you keep into `results/` here.
- `INTERESTS_PART=held-out pnpm eval:interests`: the held-out read, only as `thresholds.yaml` rules it. Its answers
  are saved in `../results/interests-held-out/`, apart from the development ones.
- `pnpm eval:interests:calibration`: scores the calibration sheet.
- `test/eval-interests.unit.test.ts` checks the sets, the label files and the scorer in CI.

## The list in the product

The list method is the product's matching (`src/interests/`, main-server `README.md`: Interests):

- A published event or a recruiting Quest gets zero to three list topics; one no topic fits is kept as read with none.
- A watched interest's words and a profile's hashtags get one or two list topics; a match is a shared topic.
- Topics stored before the list stay as they are: the topics step reads a post once, so old free topics stay on a post
  until it ends or stops recruiting, and on a watched interest until it is read again. `TopicsRelist` reads them again
  only while `TOPICS_RELIST` is `on`, which is `off` by default.

Not done: the onboarding suggestions and the first-run chips of the app still offer free words, which are mapped to
the list when kept. The score rule would need one call per post that scores every interest in use, and a call per new
interest against the live posts, with the scores stored and the threshold applied on reading.
