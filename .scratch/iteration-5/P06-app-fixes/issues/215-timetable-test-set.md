# 215: A new timetable test set of 40 pictures, never seen by the reading

Parent: [P06 spec](../spec.md)
Status: in-progress (the set is gathered and its truth checked; a second person checks it in the draft PR)

Native files: none. Releases: none. The set is evaluation data; no product code changes.

## Why

The timetable reading is measured on 9 to 10 screenshots under `mobile/__tests__/fixtures/timetable-ocr/`. Its rules, prompt and checks were chosen while looking at those same pictures, so their all-right score says little about a picture the reading has not seen. The course's testing guideline asks an AI module's evaluation for at least 30 fixed cases and a pass mark fixed before the run.

## What this ticket does

It gathers a test set by the collection guide of 2026-12-03 and freezes it in `main-server/eval/timetable-reading/test-2026-12/`:

- 40 pictures: 30 timetables in SNUTT (12 of the collector's own, s01–s12, covering the guide's hard shapes; 18 drawn at random, r01–r18), and 10 of them also in 에브리타임. Each picture holds one cell of capture × mode × device, turned by number so that every pair of values is covered.
- One truth file per picture, in the format of the old set, with the text as printed in that picture.
- `seeds.md` (each timetable's courses and meeting times), `README.md` (the record of every picture) and `pick.py` (the random draw, repeatable from the course list).

Changed from the guide, by the collector's decision:

| Guide                                                                  | This set                                                                                                                                                                                               |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| r timetables: a college, its n-th department and a year, seed 20261203 | A department drawn among all 91 undergraduate departments, positions within its whole course list, seed 20261204. A department and a year together left lists of 1 to 16 courses, short of 15 credits. |
| s timetables built to each shape of section 5                          | The collector's own timetables, past and present, assigned to the s cells by app, capture, mode and device; together they show the shapes of section 5.                                                |
| —                                                                      | r09 and r10 were entered without three of the drawn courses; the pictures and truth hold what was entered.                                                                                             |

## Not in this ticket

- Scoring the new set. `score.ts` reads `<name>.png` from the old fixtures' folder and the synthetic folder only; the new set has JPEG pictures and its own folder. Pointing the evaluation at the new set, and retiring the old set as the metric, is the next ticket, after PR 1005 (which changes `read.experiment.ts` and `pixels.ts`) is merged.
- The metric run. The scoring ticket runs it on `5.0/Main` once PR 1005 and P06-216 are merged; the pass mark, 90% of blocks all right, was fixed before the first run (the set's README).

## Acceptance

- [x] 40 pictures, each with a `.truth.json` whose `screenshot` names it; no picture cropped, resized or re-encoded.
- [x] Every r picture's times match the course list (`pick.py`), and every course not entered is marked in `seeds.md`.
- [x] The collector checked every truth file against its picture (2026-12-03).
- [x] `pick.py` prints the same 111 courses the set was entered from.
- [ ] A second person checks the pictures against the truth files.

## Comments

### Agent usage (2026-12-03)

- Agent time: about 1 h 30 min (an estimate): this session drew the timetables, sorted and renamed the pictures and built a review page; subagents classified the 40 pictures and drafted the 40 truth files.
- Tokens: the app does not report the split for this session. Estimate: about 6M input in total, nearly all of it cache reads, about 0.3M cache writes, and about 50,000 output; the subagents about 500,000 tokens (classification about 200,000, the two truth drafts about 300,000).
