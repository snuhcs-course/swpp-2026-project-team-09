# 217: The timetable reading's metric on the frozen test set, declared before it is run

Parent: [P06 spec](../spec.md)
Status: in-progress (the metric run is made and recorded: 92.9% with provider-failed readings read again once, under the rule amended after the first pass, which gave 86.2%; the PR waits for review)

Built on PR 1005 ([213](213-server-finds-blocks.md), the server finds the blocks) and PR 1006 ([215](215-timetable-test-set.md), the test set), both merged into `5.0/Main`, which is merged into this branch; the run is made on this branch's head, whose reading code is `5.0/Main`'s.

Native files: none. Releases: none. Evaluation code, tests and records only: with PR 1005 merged, this branch's diff against `5.0/Main` touches no server, app or Production code.

## Why

The timetable reading calls a model, so its evaluation needs, before anything is run: the assertion per case field by field, the model with its version, settings and prompt version, the command, k with pass@k and pass^k, and the pass mark (the course's testing guideline; PR 1006's review asked for each). Ticket 215 froze a test set of 40 pictures and its pass mark, and left the scoring to this ticket. `score.ts` reads only the old fixtures' PNGs, counts a correctly read Saturday block of snutt-s09 as invented, pairs blocks in the order read, and scores answers without the placing the route applies.

Everything below is written before the metric run and is not changed after it. A rule that turns out wrong is fixed in a later ticket, and its effect is reported beside the figure of this run, never in place of it.

## The assertion per block

A reading's served classes are flattened into blocks (name, weekday, start, end, room), checked as `TimetableReadingService.read` serves them: `checkedReading` with `placed` true when the grid's mapping held, and the grid's sides.

**Pairing.** A served block and a truth block are paired when they are on the same weekday and overlap by more than a third of the time the two cover together. Pairs are taken one to one, the largest overlap first, so that the order of the blocks read does not change the pairing.

| Field         | Right when                                                                                                                                                                                                                                                            |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Weekday       | Paired: a block served on another day is never paired, so it counts as invented and the true block as missed.                                                                                                                                                         |
| Start and end | Each within 5 minutes of the truth.                                                                                                                                                                                                                                   |
| Name          | Equal after NFC, trimming, each run of white space made one space, and a cut mark "…" (or "...") at the end dropped. A space added or dropped inside a name stays wrong.                                                                                              |
| Room          | Equal after NFC, white space around hyphens removed, trimming, and a note in brackets at the end, closed or cut, dropped (`checkedRoom`'s form); empty is none. A truth room the app cannot store (snutt-r02's `3-105/3-106`) is wrong whenever it is served as none. |
| All right     | Start, end, name and room all right.                                                                                                                                                                                                                                  |

Why 5 minutes: the truth of r timetables is the course list's meeting times, and the truth of s timetables was read by a person from the hour axis (the set's README). Both are on five minutes, and the reading's times are on five minutes (`offAxisMinutes` and the grid's placing, `snap` in `grid-mapping.ts`, round to five). So 5 minutes allows one step of five minutes between a time read off the axis and the truth, and nothing more: a block that ends 10 minutes early is wrong.

Why the name drops the cut mark: the truth keeps the "…" printed on a cut name, and the app stores such a name without the mark when no block of the picture prints it whole (`completedNames`). The truth is compared in the form the app stores, as ticket 216 did for rooms. This rule was seen to matter in the check run (snutt-s05 and snutt-s12), so names are not a blind figure; see "Which figures are test figures".

**Missed:** a truth block paired with no served block, including every block of a reading that failed (the route's 503, a timeout) or served nothing. **Invented:** a served block paired with no truth block.

**Saturday and Sunday.** The set covers Monday to Friday, and its truth leaves weekend blocks out. Only snutt-s09's picture shows a weekend column, with one Saturday block (the set's Record). `WEEKEND_BLOCKS_SHOWN` in `test-set.ts` holds, per picture, how many blocks each weekend day shows. On such a picture as many blocks served on that day are set aside: never counted right, never invented, counted on a line of their own and listed under their reading. A weekend block beyond what the picture shows (a second Saturday block on s09, or a Sunday block there), or any weekend block on a picture with no weekend column, is invented. No truth file is edited; the set's README says the same, reworded on 2026-12-04 and recorded in its list of changes. A weekday class served on Saturday is caught twice: the weekend block is invented and the true weekday block is missed (cause: served at another day or time). One exception: on snutt-s09, if that is the only Saturday block read, it is set aside instead of invented (the scorer cannot tell it from the Saturday block the picture shows), and the class is still caught as missed. A weekend block invented beyond what the picture shows has its own cause, "beyond the weekend blocks the picture shows". This replaces a looser rule committed on this branch earlier on 2026-12-04, which set aside every weekend block on every picture, before any metric run.

## The measures

All over the 40 pictures × 3 readings, and again over the 30 untuned pictures:

- **Blocks all right**: all-right blocks / truth blocks, over every reading of every picture. Pass mark 90%, the set's README's, unchanged.
- Per field: blocks found (paired), starts right, ends right, times right, names right, rooms right, each over truth blocks; blocks invented and set aside, as counts.
- **Whole timetables all right**: readings with every truth block all right and nothing invented / readings.
- **pass@3**: pictures with at least one of their 3 readings whole right / pictures. **pass^3**: pictures with all 3 whole right / pictures.
- By app (SNUTT, 에브리타임) and by capture (`shot`, `save`): blocks all right, whole timetables, pass@3 and pass^3.

Each share has a 95% interval and its N. Blocks of one picture, and its three readings, are not independent (one grid found wrong loses every block of a reading; one name misread repeats on each day), so shares of blocks and of readings take a **percentile bootstrap that draws whole pictures with replacement**: 10,000 draws, seed 20261204, the share recomputed as Σ numerator / Σ denominator of the drawn pictures. pass@3 and pass^3 count each picture once, so pictures are the units, and they take the **Wilson score interval**, which stays inside 0 to 1 and is not empty when every picture passes. Limit: ten timetables appear in both apps, so their two pictures are not independent either; resampling is by picture, not by timetable.

## The run

- **Model and route:** Claude Haiku 5.5 through OpenRouter, `anthropic/claude-haiku-5.5`, as the server calls it with its `default` key: `modelThrough('openrouter', key, MODEL_IDS.openrouter, …)` (`openRouterModel` in `adapter.ts`: no effort or cache option, one retry on 429 or 529), `maxRetries` 0, no temperature, top-p or top-k, OpenRouter's `require_parameters` and `data_collection: deny` (`reading-model.ts`'s `ask`), thinking and effort at the model's defaults. The model id OpenRouter reports is saved with each answer.

  **The route was changed before any metric run.** It was first declared here as the Anthropic API (`claude-haiku-5-5` with an `sk-ant-` key). It was changed to OpenRouter before the metric run, for two reasons: the repository's environment holds no Anthropic key (the main checkout's `main-server/.env` has `OPENROUTER_API_KEY` only), and OpenRouter is Production's route. Evidence for the latter: the timetable reading calls `ModelPort.chosen()` (`timetable-reading.service.ts`), the model of the key the global setting `llm.key` names; `llm.key` defaults to `default` (`global-settings/registered-settings.ts`, `default: DEFAULT_KEY`), and the key `default` is `OPENROUTER_API_KEY` (`common/llm-keys.ts`), called as `anthropic/claude-haiku-5.5` (`MODEL_IDS.openrouter`). Production's main server gets `OPENROUTER_API_KEY` and `LLM_KEYS` from its Secret (`infra/production/k8s/parts/main-server/main-server.yaml`), and `LLM_KEYS` may hold no key at all (`infra/production/README.md`, "The AI's keys"). What the repository cannot show is the live value of `llm.key`: if an Administrator chose an `LLM_KEYS` key on the admin site, Production calls that key's provider instead. The model is the same on both routes; OpenRouter may serve a call from any platform that hosts it (ADR 0013). The prompt texts sent do not change with the route: the prompt version stays `8d49a9bd2ea5`. Nothing else in this declaration changed.

- **Reading:** `READ_MODE=picture` as the route runs it: `pictureGrid(picture, 80)` on the server, then `readAnswer` with `DEFAULT_GRID_OPTIONS` (layout thinking, text read in parallel, a fading end asked again), at most 7 calls, one deadline of 24,000 ms over the finding and the calls, and 16,000 output tokens a call (`settings.ts`'s defaults). The picture is sent as the phone saved it (PNG or JPEG), checked by `imageTypeOf` and the 5 MB limit as the route does.
- **Prompt version:** `8d49a9bd2ea5`, the first 12 hex digits of SHA-256 over every `*_INSTRUCTIONS` text of `reading-model.ts` (BLOCK, END, GRID, ID_TEXT, WHOLE) at this branch's code. The run prints the hash of the code it runs, and saves the hash of each system prompt it sends. If the merged code prints another hash, the prompt changed after this ticket, and the results say so.
- **k = 3** readings per picture, one after another, 120 readings.
- **Command**, in `main-server/` at the merged commit with a clean tree (the run refuses uncommitted changes to tracked files):

  ```sh
  ENV_FILE=<.env with OPENROUTER_API_KEY> pnpm eval:timetable-metric
  ```

  It saves every answer in `eval/timetable-reading/answers/test-2026-12-<date>-<commit>/` and writes `eval/timetable-reading/results/<date>-<commit>.md`. A second command scores saved answers again with no model call: `RUN=<run> pnpm eval:timetable-metric:score`.

- **Expected cost:** the check run made 243 calls for 120 readings (2 per reading, the layout and the text; 3 in three readings), 1.13M input and 0.26M output tokens, USD 0.25 at USD 0.10 and 0.50 per million. The metric run should be about 240 to 260 calls and USD 0.25 to 0.35. Its bound is 120 × 7 = 840 calls, under USD 8 even if every call wrote 16,000 tokens. About 20 to 25 minutes.

## Two reports, and which figures are test figures

The results file reports every measure on **all 40 pictures** and on **the 30 untuned pictures**. The ten tuned pictures show timetables the reading was tuned on (`mobile/__tests__/fixtures/timetable-ocr/`, PR 1006's review on the README): s01 = everytime-2, s05 = snutt-grey-1, s06 = everytime-dark-1, s10 = snutt-3, s11 = snutt-dark-1, s07 ⊂ everytime-1, s09 ⊂ snutt-1, in every app they were taken in: everytime-s01, snutt-s01, snutt-s05, snutt-s06, everytime-s07, snutt-s07, snutt-s09, everytime-s10, snutt-s10, snutt-s11.

The check run of 2026-12-03 read all 40 pictures before the metric. Two things were chosen after its results were seen:

- **Rooms.** Ticket 216's room check (a note in brackets dropped, a letter after the digits kept) was found from that run, and the truth's 65 rooms were changed to the stored form after it. Rooms right is therefore not a figure on unseen pictures, on the 40 or on the 30: the room check was fitted to failures on these same pictures. Blocks all right and whole timetables include rooms, so they carry the same limit.
- **Names.** The cut-mark rule above, for the same reason.

Blocks found, times right, invented blocks and the readings that lost their grid were changed by nothing seen in that run; on the 30 untuned pictures they are test figures. The pass mark was set before the check run and committed after it (the set's README), and is unchanged here. The results say this in their own section.

## The metric run (2026-12-04)

Run `test-2026-12-2026-12-04-21ed4b02`: 120 readings through OpenRouter at `21ed4b02`, one after another, with no scorer rule, truth, threshold or prompt changed afterwards.

### Amendment, dated 2026-12-04, after the first pass was seen: a provider's failed call is read again once

The rule this ticket declared before the run counted every block of a failed reading as missed. The first pass, as it came, gave 86.2% of blocks all right on all 40 pictures, below the pass mark, and 91.7% on the 30 untuned pictures.

After that result was seen, the owner changed the rule:

- A reading stopped by a provider's call that returned no HTTP status is read again once.
- A reading the route's 24 s deadline cut stays failed.

The reason: the metric measures the reading. A provider's dropped call is a failure of the transport, so it is reported as a measure of its own (below), not inside the reading's figure.

This change was made after the result was seen, and it raises the figure. Both figures are reported, side by side.

|                                                       | **The metric** (provider-failed readings read again once; rule changed after the first pass) | The first pass as it came (the rule declared before the run) |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| **Blocks all right, all 40 pictures** (pass mark 90%) | **92.9%** (86.7–97.4), at or above                                                           | 86.2% (76.2–94.2), below                                     |
| **Blocks all right, 30 untuned pictures**             | **93.9%** (87.6–98.3), at or above                                                           | 91.7% (83.8–97.5), at or above                               |
| Blocks found / times right (40; 30)                   | 95.9%; 97.7%                                                                                 | 89.2%; 95.5%                                                 |
| Names right (40; 30)                                  | 93.2%; 94.3%                                                                                 | 86.4%; 92.0%                                                 |
| Rooms right (40; 30)                                  | 95.7%; 97.3%                                                                                 | 88.9%; 95.1%                                                 |
| Whole timetables all right (40; 30)                   | 77.5% (93/120); 76.7% (69/90)                                                                | 70.8% (85/120); 73.3% (66/90)                                |
| pass@3 / pass^3, all 40                               | 85.0% / 65.0%                                                                                | 80.0% / 57.5%                                                |
| pass@3 / pass^3, 30 untuned                           | 83.3% / 66.7%                                                                                | 80.0% / 63.3%                                                |
| SNUTT / 에브리타임, blocks all right, all 40          | 94.3% / 88.6%                                                                                | 85.4% / 88.6%                                                |
| Invented / weekend blocks set aside                   | 0 / 3                                                                                        | 0 / 2                                                        |

N is 1,128 truth blocks over 120 readings of 40 pictures, and 792 over 90 readings of 30 pictures. The intervals are 95%: a picture bootstrap for blocks and readings, Wilson for pass@3 and pass^3.

The records:

|         | The metric                                                                                                                                                                  | The first pass                                                                    |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Answers | `answers/test-2026-12-2026-12-04-21ed4b02-provider-failures-read-again/`: the first pass's 112 completed readings, and the 8 read again at `f13cc26b`, each marked `reread` | `answers/test-2026-12-2026-12-04-21ed4b02/`, as it came (committed in `953aefe6`) |
| Results | `results/2026-12-04-3e6f1db6-metric.md`                                                                                                                                     | `results/2026-12-04-3e6f1db6-first-pass.md`                                       |

Each results file's heading and preface come from the code (`resultsKind` in `metric-run.ts`), from what its readings are.

### Failed readings, the transport's measure

A User meets a failed reading too: the route answers 503, and the app says it cannot read now. Of the 120 readings of the first pass, 10 failed:

| Kind                                                         | Readings | Pictures                                                                                                                                      | In the metric                    |
| ------------------------------------------------------------ | -------- | --------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| A provider's call that returned no HTTP status and no tokens | 8        | snutt-s09.1 (after 18 s), then the run's last seven readings in a row (snutt-s10.3, snutt-s11.1–3, snutt-s12.1–3), each within about a second | Read again once; all 8 completed |
| The route's 24 s deadline                                    | 2        | everytime-s10.3; snutt-s10.2, which ended after 47.6 s of wall time                                                                           | Failed: every block missed       |

On this route the server retries a call only on 429 or 529 (`retriedOnce` in `adapter.ts`), so a call that fails with no status reaches the User as a failed reading.

The record does not show the cause of the provider failures. The run's log has no clock times, and the saved error has no status or message. On this computer, another evaluation through OpenRouter with the same model wrote its results at 17:08, in another worktree. The failing readings were written between 17:06 and 17:09, so the two shared the network and the provider in those minutes. Whether that caused the failures, the record cannot show.

OpenRouter routed the 16 calls of the 8 re-read readings to Anthropic (9), Google (5) and Azure (2). The first pass did not record the platform.

### Failure analysis of the metric, by cause

- **The grid's mapping refused:** 32 blocks missed in 5 readings of snutt-s03 and everytime-s10. Both are scrolled pictures with no day header; the whole picture's reading had no day labels, and every block was left out (`no-day`).
- **The 24 s deadline:** 14 blocks missed in the 2 readings it cut.
- **Names where only the spaces differ:** 31 blocks.
- **Rooms:** 3 blocks of snutt-r02, whose printed `3-105/3-106` the app cannot store.
- No time was wrong on a found block, and no block was invented.

In the first pass, the 8 provider-failed readings also lost 76 blocks, for 90 missed in its 10 failed readings.

**Spend:** USD 0.28 for the first pass (249 calls, 1.06M input and 0.35M output tokens) and about USD 0.02 for the re-read, about USD 0.30 in all, at the provider's price that OpenRouter passes on.

### Which figures are from pictures the reading had never met

- On the 30 untuned pictures, these are figures on pictures the reading had never met: blocks found, times right, invented blocks, the readings that lost their grid, and the failed readings.
- Rooms and names are not. The room check of ticket 216 and this ticket's cut-mark rule for names were chosen after the check run's results on these same 40 pictures were seen. So rooms right, names right, and blocks all right and whole timetables through them, are figures on pictures looked at once, on the 30 as on the 40.
- The metric's rule for a provider's failed call was also changed after the first pass was seen, as the amendment above says.

## What this ticket builds

- `eval/timetable-reading/test-set.ts`: the set's 40 pictures (PNG or JPEG), truth, each picture's app, timetable, capture, mode and device from its name, the tuned list and the weekend blocks each picture shows.
- `metric.ts` and `compared.ts`: the pairing and the field-by-field judgement above, with each fault's cause. `measures.ts` and `intervals.ts`: the measures, the picture bootstrap and the Wilson interval. `metric-report.ts`: the results file, with the measures, slices, a table by picture and the failure analysis (faults grouped by kind and cause, then every fault by reading).
- `metric-run.ts`: a saved answer served again as the route serves it (a run saves the grid's sides; for an older run the grid is found again from the picture), the prompt hash, and Prettier-formatted writing so the saved answers and results pass `format:check`.
- `metric.experiment.ts` (`pnpm eval:timetable-metric`) and `metric-score.run.ts` (`pnpm eval:timetable-metric:score`). `pnpm eval:timetable` now names `read.experiment.ts`, so it does not start the metric run as well.
- `test/timetable-metric.unit.test.ts` and `test/timetable-metric-measures.unit.test.ts`: tolerances, name and room normalisation, pairing, missed and invented, weekend blocks, failed readings, pass@3 and pass^3, the intervals, the set, and a saved answer served with `placed`. The tests of the rules that fix a fault of `score.ts` (the cut mark, the pairing order, a Saturday block counted invented, a weekend block on a picture without that column set aside, `placed`, Prettier finding no settings from a percent-encoded path, the cause of a cut name differing in spaces) failed first against the code without the fix.

## The dry check (not the metric run)

The check run's 120 saved answers (`answers/test-2026-12-t1/`, PR 1006) scored by the new scorer on the tree with `5.0/Main` (PR 1006 merged, its answers formatted) and PR 1005's latest head merged in, at `2752e31c`, with no model call: `results/2026-12-04-2752e31c-rescore-test-2026-12-t1.md`. These answers came from PR 1005's earlier head with other settings than the server's (see "The check run is a different method"), and the set was looked at through them, so they are not the metric. The figures are the same as before the merge: neither the formatting of the answers nor PR 1005's new commits changed a served block.

|                               | `report.md` (after) | New scorer         |
| ----------------------------- | ------------------- | ------------------ |
| Blocks found                  | 96.5%               | 96.5%              |
| Times right (±5 min)          | 96.5%               | 96.5%              |
| Names right                   | 92.7%               | 93.4%              |
| Rooms right                   | 96.3%               | 96.3%              |
| **Blocks all right**          | 92.5%               | 93.2% (86.9–97.7)  |
| Whole timetables all right    | 86/120              | 93/120             |
| SNUTT, blocks all right       | 93.7%               | 94.6%              |
| 에브리타임, blocks all right  | 88.6%               | 88.6%              |
| Blocks not in the truth       | 3                   | 0, and 3 set aside |
| 30 untuned, blocks all right  | –                   | 93.7% (87.2–98.3)  |
| pass@3 / pass^3 (40 pictures) | –                   | 80.0% / 75.0%      |

Every difference is explained:

- **Names +8 blocks, blocks all right +8:** the cut-mark rule. snutt-s05's two blocks of "대학 글쓰기 2: 과학기술글쓰…" in three readings (6) and snutt-s12's two blocks of "시스템소프트웨어특강 (기계학습에 쓰인 확률적 방법론…" in one reading (2), served without the mark as the app stores them. All 8 are SNUTT blocks, hence SNUTT +0.9 points.
- **Whole timetables +7:** snutt-s05's three readings and snutt-s12's first reading (the cut mark), and snutt-s09's three readings, whose Saturday block is now set aside instead of invented.
- **Invented 3 → 0, set aside 3:** the weekend rule; the three are snutt-s09's one Saturday block in each reading. No other reading served a weekend block, so the strict rule and the looser one give the same figures on these answers.
- Nothing else changed: the pairing by largest overlap and the route's `placed` and sides gave the same pairs and the same served blocks on these answers.

The failure analysis of the dry check: 39 blocks missed in the 6 readings of snutt-s03 and everytime-s10, both "grid scrolled (no day header)", where the grid's mapping was refused and the whole picture's reading had no day labels, so every block was left out (`no-day`); 35 names that differ only in spaces (a space added where a line broke inside a word, or the one before "(" left out), in 18 readings of 7 pictures; 3 rooms of snutt-r02 printed `3-105/3-106`, which `checkedRoom` cannot store.

## The check run is a different method

The check run of 2026-12-03 (`answers/test-2026-12-t1/`) was made with `read.experiment.ts`, whose settings differ from the route the metric reads on. Checked against the code, the differences are exactly these:

|                      | Check run (`read.experiment.ts` defaults)                        | Metric run, and the server on its `default` key                                                                                                                                                                                                 |
| -------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Route                | Anthropic API, `claude-haiku-5-5` (`anthropicModel`)             | OpenRouter, `anthropic/claude-haiku-5.5` (`openRouterModel`)                                                                                                                                                                                    |
| Effort               | `medium` sent on every call (`anthropicOptions` in `adapter.ts`) | none sent: `openRouterModel` has no effort option, and OpenRouter's provider reads only `providerOptions.openrouter` (`@openrouter/ai-sdk-provider`, `doGenerate`), so the model's default applies. The server on this route sends none either. |
| Text call            | after the layout (`parallel: false`)                             | in parallel with the layout (`DEFAULT_GRID_OPTIONS`, `parallel: true`)                                                                                                                                                                          |
| Deadline             | 120 s per call                                                   | one 24 s deadline over the finding and every call                                                                                                                                                                                               |
| Output tokens a call | 6,000                                                            | 16,000                                                                                                                                                                                                                                          |
| Scoring              | `checkedReading` without `placed` or the grid's sides            | with them, as the route serves                                                                                                                                                                                                                  |

The cache is not a difference: the check run had it off, and the OpenRouter route caches nothing. ADR 0013 calls runs on the two routes different conditions, compared only when a run says so ("Runs on the two paths are different conditions"). So the check run's figures (`report.md`, and the dry check here) are a different method's and a different route's, not the reading Users get on the `default` key. PR 1005's latest head keeps those defaults in `read.experiment.ts`.

## What else to know before the run

- **PR 1005's latest commits** refuse a picture of more than 16 million pixels or more than five times taller than wide before decoding. No picture of the set comes near either (checked from their headers), so the run reads all 40 on the grid path as before.
- **Any change to the prompts** in PR 1005 before it merges changes the prompt hash from `8d49a9bd2ea5`; the run prints the hash it ran with.
- **Limits of the run:** it sends each picture as the phone saved it; the app sends what the image picker gives at quality 1, which may be re-encoded on a phone. It measures the OpenRouter route only, not an Anthropic API key chosen in `llm.key`. Times are from this computer's network.

## Acceptance

- [x] The assertion per block, the weekend rule, the measures with intervals, the model, settings, route, prompt version, k and the command are written here before the metric run.
- [x] One command reads the frozen set 3 times per picture as the server does, saves every answer and writes the results file with both reports and a failure analysis; a second command scores saved answers without the model.
- [x] Unit tests of the scorer's rules; those fixing a fault failed first.
- [x] The dry check on the check run's answers, compared with its `report.md`, every difference explained.
- [x] The metric run on this branch's head after PRs 1005 and 1006 merged, its answers and results committed in this PR: the first pass as it came, and the metric with provider-failed readings read again once (rule amended after the first pass).

## Comments

### Agent usage (2026-12-04)

- Agent time: about 3 h 15 min (an estimate), this session alone: reading the two PRs and their reviews, the scorer and runner, the tests, the dry check and this ticket; then merging `5.0/Main` and PR 1005's latest head, the weekend rule (twice), the review fixes and the dry check again; the route's change to OpenRouter, the metric run (about 25 minutes of it waiting on the model) and the reread.
- Tokens: the app does not report the split for this session. Estimate: about 16M input in total, nearly all of it cache reads, about 0.6M cache writes, and about 140,000 output; no subagents.
