# The 2026-12 test set, check run of 2026-12-03

The answers of the first run on `../../test-2026-12/` (40 pictures, 3 readings each). The run checked the set and the scorer; it is not the metric (the set's README). Pass mark: 90% of truth blocks all right.

- Code: PR 1005's head `d6a08202` (the server finds the blocks, `READ_MODE=picture`), with `score.ts` reading the set's folder and JPEG pictures.
- Model: `claude-haiku-5-5` through the Anthropic API, `READS=3`. Cost about USD 0.25; median 10.9 s a reading, p90 16.7 s.
- Each file is `<picture>.<n>.json`: the model's answer as saved by `read.experiment.ts`.

## Scores

Scored by `score.ts`. "Before" is the room check and truth of 2026-12-03; "after" is the same answers scored with P06-216's room check (merged) and the truth without the note "(무선랜제공)" (2026-12-04). No model was called again.

|                                       | Before | After     |
| ------------------------------------- | ------ | --------- |
| Blocks found                          | 96.5%  | 96.5%     |
| Times right (±5 min)                  | 96.5%  | 96.5%     |
| Names right                           | 92.7%  | 92.7%     |
| Rooms right                           | 78.5%  | 96.3%     |
| **Blocks all right**                  | 75.0%  | **92.5%** |
| Whole timetables all right            | 69/120 | 86/120    |
| SNUTT, blocks all right               | 91.2%  | 93.7%     |
| 에브리타임, blocks all right          | 24.2%  | 88.6%     |
| Blocks read that are not in the truth | 3      | 3         |

Truth blocks: 1128 over 120 readings.

## By picture (after)

| Picture                               | Blocks | All right, 3 readings | Found | Names | Rooms | Not in truth |
| ------------------------------------- | ------ | --------------------- | ----- | ----- | ----- | ------------ |
| snutt-r01-shot-light-android-기본     | 6      | 18/18                 | 18/18 | 18/18 | 18/18 | 0            |
| everytime-r01-save-dark-ios-기본      | 6      | 15/18                 | 18/18 | 15/18 | 18/18 | 0            |
| snutt-r02-save-dark-ios-기본          | 11     | 30/33                 | 33/33 | 33/33 | 30/33 | 0            |
| snutt-r03-shot-dark-ios-기본          | 8      | 24/24                 | 24/24 | 24/24 | 24/24 | 0            |
| snutt-r04-save-light-android-기본     | 10     | 30/30                 | 30/30 | 30/30 | 30/30 | 0            |
| everytime-r04-shot-light-ios-기본     | 10     | 30/30                 | 30/30 | 30/30 | 30/30 | 0            |
| snutt-r05-shot-light-ios-기본         | 12     | 36/36                 | 36/36 | 36/36 | 36/36 | 0            |
| snutt-r06-save-dark-android-기본      | 5      | 15/15                 | 15/15 | 15/15 | 15/15 | 0            |
| snutt-r07-shot-dark-android-기본      | 8      | 21/24                 | 24/24 | 21/24 | 24/24 | 0            |
| everytime-r07-save-light-ios-기본     | 8      | 24/24                 | 24/24 | 24/24 | 24/24 | 0            |
| snutt-r08-save-light-ios-기본         | 10     | 30/30                 | 30/30 | 30/30 | 30/30 | 0            |
| snutt-r09-shot-light-android-기본     | 11     | 33/33                 | 33/33 | 33/33 | 33/33 | 0            |
| snutt-r10-save-dark-ios-기본          | 9      | 27/27                 | 27/27 | 27/27 | 27/27 | 0            |
| everytime-r10-shot-dark-ios-기본      | 10     | 30/30                 | 30/30 | 30/30 | 30/30 | 0            |
| snutt-r11-shot-dark-ios-기본          | 11     | 33/33                 | 33/33 | 33/33 | 33/33 | 0            |
| snutt-r12-save-light-android-기본     | 10     | 24/30                 | 30/30 | 24/30 | 30/30 | 0            |
| snutt-r13-shot-light-ios-기본         | 10     | 30/30                 | 30/30 | 30/30 | 30/30 | 0            |
| everytime-r13-save-dark-android-기본  | 10     | 29/30                 | 30/30 | 29/30 | 30/30 | 0            |
| snutt-r14-save-dark-android-기본      | 11     | 33/33                 | 33/33 | 33/33 | 33/33 | 0            |
| snutt-r15-shot-dark-android-기본      | 8      | 24/24                 | 24/24 | 24/24 | 24/24 | 0            |
| snutt-r16-save-light-ios-기본         | 9      | 27/27                 | 27/27 | 27/27 | 27/27 | 0            |
| everytime-r16-shot-light-android-기본 | 9      | 27/27                 | 27/27 | 27/27 | 27/27 | 0            |
| snutt-r17-shot-light-android-기본     | 10     | 30/30                 | 30/30 | 30/30 | 30/30 | 0            |
| snutt-r18-save-dark-ios-기본          | 12     | 36/36                 | 36/36 | 36/36 | 36/36 | 0            |
| snutt-s01-shot-light-ios-기본         | 13     | 39/39                 | 39/39 | 39/39 | 39/39 | 0            |
| everytime-s01-save-dark-android-기본  | 13     | 39/39                 | 39/39 | 39/39 | 39/39 | 0            |
| snutt-s02-save-dark-android-기본      | 9      | 27/27                 | 27/27 | 27/27 | 27/27 | 0            |
| snutt-s03-shot-dark-android-기본      | 6      | 0/18                  | 0/18  | 0/18  | 0/18  | 0            |
| snutt-s04-save-light-ios-기본         | 6      | 18/18                 | 18/18 | 18/18 | 18/18 | 0            |
| everytime-s04-shot-light-android-기본 | 6      | 18/18                 | 18/18 | 18/18 | 18/18 | 0            |
| snutt-s05-shot-light-android-기본     | 14     | 36/42                 | 42/42 | 36/42 | 42/42 | 0            |
| snutt-s06-save-dark-ios-기본          | 12     | 36/36                 | 36/36 | 36/36 | 36/36 | 0            |
| snutt-s07-shot-dark-ios-기본          | 11     | 33/33                 | 33/33 | 33/33 | 33/33 | 0            |
| everytime-s07-save-light-android-기본 | 12     | 30/36                 | 36/36 | 30/36 | 36/36 | 0            |
| snutt-s08-save-light-android-기본     | 7      | 9/21                  | 21/21 | 9/21  | 21/21 | 0            |
| snutt-s09-shot-light-ios-기본         | 9      | 27/27                 | 27/27 | 27/27 | 27/27 | 3            |
| snutt-s10-save-dark-android-기본      | 7      | 21/21                 | 21/21 | 21/21 | 21/21 | 0            |
| everytime-s10-shot-dark-android-기본  | 7      | 0/21                  | 0/21  | 0/21  | 0/21  | 0            |
| snutt-s11-shot-dark-android-기본      | 14     | 42/42                 | 42/42 | 42/42 | 42/42 | 0            |
| snutt-s12-save-light-ios-기본         | 6      | 12/18                 | 18/18 | 12/18 | 18/18 | 0            |

## What is still wrong (after)

- Two pictures where the server found no grid, so no block was read: snutt-s03 (a detail sheet over the bottom of the timetable) and everytime-s10.
- Names with a space added where a line broke inside a word, or the "…" of a cut name dropped.
- The 3 blocks not in the truth are snutt-s09's Saturday block; the set covers Monday to Friday.
