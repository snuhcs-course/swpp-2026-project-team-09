# Timetable reading metric: the server tries a dropped call once more (ticket 218), under ticket 217's rule as first declared

**A new measurement of a changed product on a set already read (P06 ticket 218).** The server now tries a timetable reading's call once more when it got no HTTP status, within the reading's deadline. Scored under ticket 217's rule as first declared: every block of a failed reading counts as missed, and the runner reads nothing again. The pictures are the same frozen set that ticket 217's run read on 2026-12-04.

Every picture of `test-2026-12/` read 3 times as the server reads it, the answers in `answers/test-2026-12-2026-12-04-cd62c686/`, at commit `cd62c686973a8c18b363a4b791ed3abb22bb8850`.

## Setup

- Model: `anthropic/claude-haiku-5.5` (Claude Haiku 5.5) through OpenRouter, as the server calls it with its `default` key (`modelThrough('openrouter', …)`): no temperature, top-p or top-k, the provider's default thinking and effort, OpenRouter's `require_parameters` and `data_collection: deny`; OpenRouter reported the model as anthropic/claude-haiku-5.5.
- Reading: `READ_MODE=picture`, the server's `DEFAULT_GRID_OPTIONS` (layout thinking, text in parallel, a fading end asked again), at most 7 calls, one deadline of 24000 ms over the finding and the calls, 16000 output tokens a call; a reading that fails counts as no block read.
- Platforms OpenRouter routed the calls to: Azure ×115, Anthropic ×60, Google ×74.
- Prompt version: `8d49a9bd2ea5` over BLOCK_INSTRUCTIONS, END_INSTRUCTIONS, GRID_INSTRUCTIONS, ID_TEXT_INSTRUCTIONS, WHOLE_INSTRUCTIONS; the system prompts sent, by hash: 4f4fa3f09d45, 164650027269, 62c688df3c17, 07b1f8edaba0.
- k = 3 readings per picture, one after another; 40 pictures.
- Usage: 251 calls, 1143380 input and 364362 output tokens, USD 0.2965 at USD 0.10 and 0.50 per million, the provider's price OpenRouter passes on; a reading's median 9605 ms, p90 14569 ms, on this computer's network.
- Command: `ENV_FILE=<.env with OPENROUTER_API_KEY> pnpm eval:timetable-metric` in `main-server/`; scored again with `RUN=test-2026-12-2026-12-04-cd62c686 pnpm eval:timetable-metric:score`.

## Pass mark

- All 40 pictures: 92.6% of 1128 truth blocks all right: at or above the pass mark of 90.0%.
- The 30 untuned pictures: 92.8% of 792 truth blocks all right: at or above the pass mark of 90.0%.

The pass mark, 90% of truth blocks all right over every reading of every picture, is the test set's README's, unchanged.

## Failed readings

Of 120 readings, 2 failed and count every block as missed: 2 cut by the route's 24 s deadline, 0 stopped by a provider's call that returned no HTTP status, 0 for another cause. 0 readings were read again once after a provider's failed call and are counted as read again (each marked `reread`). A User meets a failed reading too, as the route's 503; on this route the server tries a call once more on 429 or 529, and a timetable reading's call once more when it got no HTTP status, within the reading's deadline (ticket 218).

## Calls the server tried again

251 model calls sent 251 HTTP requests. 0 calls had a request that got no HTTP status. 0 calls, in 0 readings, were sent more than once: none.

## Beside ticket 217's two figures (added by hand after the run)

The provider dropped no call in this run, so the rule of ticket 218 never fired: this run does not exercise the fix. Ticket 217's figures, on the same frozen set and the same route, without the fix:

| Blocks all right                | This run            | Ticket 217's first pass as it came (the same scoring rule) | Ticket 217's metric (the 8 provider-failed readings read again once by the runner; rule changed after the first pass was seen) |
| ------------------------------- | ------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| All 40 pictures (pass mark 90%) | 92.6% (86.3%–97.1%) | 86.2% (76.2%–94.2%)                                        | 92.9% (86.7%–97.4%)                                                                                                            |
| 30 untuned pictures             | 92.8% (86.1%–97.6%) | 91.7% (83.8%–97.5%)                                        | 93.9% (87.6%–98.3%)                                                                                                            |
| Readings failed with no status  | 0                   | 8                                                          | 0 (the 8 read again)                                                                                                           |

The difference from the first pass comes from the absence of dropped calls in this run, not from the fix at work. P06 ticket 218 has the full comparison.

## Measures

Each cell is the share with its 95% interval. Shares of blocks and of readings take a percentile bootstrap that draws whole pictures with replacement (10,000 draws, a fixed seed); pass@3 and pass^3 are shares of pictures, with the Wilson score interval.

| Measure                                           | All 40 pictures      | 30 untuned pictures  | Counted over                                                                             |
| ------------------------------------------------- | -------------------- | -------------------- | ---------------------------------------------------------------------------------------- |
| Blocks found (paired with a truth block)          | 96.5% (90.8%–100.0%) | 97.7% (92.7%–100.0%) | truth blocks: 1128 / 792                                                                 |
| Starts right (±5 min)                             | 96.5% (90.8%–100.0%) | 97.7% (92.7%–100.0%) | truth blocks: 1128 / 792                                                                 |
| Ends right (±5 min)                               | 96.0% (90.2%–100.0%) | 97.0% (91.3%–100.0%) | truth blocks: 1128 / 792                                                                 |
| Times right (start and end)                       | 96.0% (90.2%–100.0%) | 97.0% (91.3%–100.0%) | truth blocks: 1128 / 792                                                                 |
| Names right                                       | 93.4% (87.2%–97.8%)  | 93.9% (87.5%–98.4%)  | truth blocks: 1128 / 792                                                                 |
| Rooms right                                       | 96.3% (90.6%–100.0%) | 97.3% (92.2%–100.0%) | truth blocks: 1128 / 792                                                                 |
| **Blocks all right**                              | 92.6% (86.3%–97.1%)  | 92.8% (86.1%–97.6%)  | truth blocks: 1128 / 792                                                                 |
| Whole timetables all right                        | 75.8% (63.3%–86.7%)  | 74.4% (60.0%–87.8%)  | readings: 120 / 90                                                                       |
| pass@3 (a picture read whole right at least once) | 85.0% (70.9%–92.9%)  | 83.3% (66.4%–92.7%)  | pictures: 40 / 30                                                                        |
| pass^3 (a picture read whole right every time)    | 67.5% (52.0%–79.9%)  | 66.7% (48.8%–80.8%)  | pictures: 40 / 30                                                                        |
| Blocks invented                                   | 0                    | 0                    | blocks served that pair with no truth block                                              |
| Weekend blocks set aside                          | 3                    | 0                    | blocks served on a weekend column the picture shows and its truth leaves out (snutt-s09) |

### By app and by capture

| Slice                            | Pictures of | N pictures | Blocks all right    | Whole timetables    | pass@3              | pass^3              |
| -------------------------------- | ----------- | ---------- | ------------------- | ------------------- | ------------------- | ------------------- |
| App: SNUTT                       | all 40      | 30         | 93.8% (87.6%–98.2%) | 78.9% (64.4%–91.1%) | 86.7% (70.3%–94.7%) | 73.3% (55.6%–85.8%) |
| App: 에브리타임                  | all 40      | 10         | 88.6% (70.6%–98.4%) | 66.7% (40.0%–90.0%) | 80.0% (49.0%–94.3%) | 50.0% (23.7%–76.3%) |
| App: SNUTT                       | 30 untuned  | 23         | 91.7% (83.3%–97.7%) | 73.9% (56.5%–89.9%) | 82.6% (62.9%–93.0%) | 69.6% (49.1%–84.4%) |
| App: 에브리타임                  | 30 untuned  | 7          | 96.6% (92.5%–99.5%) | 76.2% (47.6%–95.2%) | 85.7% (48.7%–97.4%) | 57.1% (25.0%–84.2%) |
| Capture: save (the app's export) | all 40      | 20         | 94.4% (88.7%–98.3%) | 73.3% (55.0%–90.0%) | 85.0% (64.0%–94.8%) | 65.0% (43.3%–81.9%) |
| Capture: shot (screenshot)       | all 40      | 20         | 90.8% (79.2%–98.5%) | 78.3% (60.0%–93.3%) | 85.0% (64.0%–94.8%) | 70.0% (48.1%–85.5%) |
| Capture: save (the app's export) | 30 untuned  | 16         | 93.5% (86.4%–98.5%) | 70.8% (50.0%–89.6%) | 81.3% (57.0%–93.4%) | 62.5% (38.6%–81.5%) |
| Capture: shot (screenshot)       | 30 untuned  | 14         | 92.0% (79.5%–99.3%) | 78.6% (57.1%–95.2%) | 85.7% (60.1%–96.0%) | 71.4% (45.4%–88.3%) |

## Which figures are test figures

- The 30 untuned pictures were not used to choose any rule, prompt or check of the reading before the check run of 2026-12-03. The ten tuned pictures show timetables the reading was tuned on: everytime-s01-save-dark-android-기본, everytime-s07-save-light-android-기본, everytime-s10-shot-dark-android-기본, snutt-s01-shot-light-ios-기본, snutt-s05-shot-light-android-기본, snutt-s06-save-dark-ios-기본, snutt-s07-shot-dark-ios-기본, snutt-s09-shot-light-ios-기본, snutt-s10-save-dark-android-기본, snutt-s11-shot-dark-android-기본.
- The check run of 2026-12-03 read all 40 pictures, and two things were changed after it was seen: the room check (P06 ticket 216, which takes off "(무선랜제공)" and keeps a room ending in a letter) with the truth's 65 rooms, and this scorer's rule that a name's cut mark "…" is not compared (P06 ticket 217). Rooms and names, and blocks all right through them, are therefore measured on pictures that were looked at once, on all 40 and on the 30 alike. They are not figures on unseen pictures. Blocks found, times, invented blocks and whole-picture failures were changed by nothing seen in that run.

## By picture

| Picture                                       | Blocks | All right | Found | Times | Names | Rooms | Invented | Weekend set aside | Whole readings | How read                    |
| --------------------------------------------- | ------ | --------- | ----- | ----- | ----- | ----- | -------- | ----------------- | -------------- | --------------------------- |
| everytime-r01-save-dark-ios-기본              | 6      | 15/18     | 18/18 | 18/18 | 15/18 | 18/18 | 0        | 0                 | 0/3            | grid                        |
| everytime-r04-shot-light-ios-기본             | 10     | 28/30     | 30/30 | 30/30 | 28/30 | 30/30 | 0        | 0                 | 2/3            | grid                        |
| everytime-r07-save-light-ios-기본             | 8      | 24/24     | 24/24 | 24/24 | 24/24 | 24/24 | 0        | 0                 | 3/3            | grid                        |
| everytime-r10-shot-dark-ios-기본              | 10     | 30/30     | 30/30 | 30/30 | 30/30 | 30/30 | 0        | 0                 | 3/3            | grid                        |
| everytime-r13-save-dark-android-기본          | 10     | 29/30     | 30/30 | 30/30 | 29/30 | 30/30 | 0        | 0                 | 2/3            | grid                        |
| everytime-r16-shot-light-android-기본         | 9      | 27/27     | 27/27 | 27/27 | 27/27 | 27/27 | 0        | 0                 | 3/3            | grid                        |
| everytime-s01-save-dark-android-기본 (tuned)  | 13     | 39/39     | 39/39 | 39/39 | 39/39 | 39/39 | 0        | 0                 | 3/3            | grid                        |
| everytime-s04-shot-light-android-기본         | 6      | 18/18     | 18/18 | 18/18 | 18/18 | 18/18 | 0        | 0                 | 3/3            | grid                        |
| everytime-s07-save-light-android-기본 (tuned) | 12     | 32/36     | 36/36 | 36/36 | 32/36 | 36/36 | 0        | 0                 | 1/3            | grid                        |
| everytime-s10-shot-dark-android-기본 (tuned)  | 7      | 0/21      | 0/21  | 0/21  | 0/21  | 0/21  | 0        | 0                 | 0/3            | whole-after-refused, failed |
| snutt-r01-shot-light-android-기본             | 6      | 11/18     | 18/18 | 12/18 | 17/18 | 18/18 | 0        | 0                 | 1/3            | grid, whole-after-refused   |
| snutt-r02-save-dark-ios-기본                  | 11     | 30/33     | 33/33 | 33/33 | 33/33 | 30/33 | 0        | 0                 | 0/3            | grid                        |
| snutt-r03-shot-dark-ios-기본                  | 8      | 24/24     | 24/24 | 24/24 | 24/24 | 24/24 | 0        | 0                 | 3/3            | grid                        |
| snutt-r04-save-light-android-기본             | 10     | 30/30     | 30/30 | 30/30 | 30/30 | 30/30 | 0        | 0                 | 3/3            | grid                        |
| snutt-r05-shot-light-ios-기본                 | 12     | 36/36     | 36/36 | 36/36 | 36/36 | 36/36 | 0        | 0                 | 3/3            | grid                        |
| snutt-r06-save-dark-android-기본              | 5      | 13/15     | 15/15 | 15/15 | 13/15 | 15/15 | 0        | 0                 | 1/3            | grid                        |
| snutt-r07-shot-dark-android-기본              | 8      | 21/24     | 24/24 | 24/24 | 21/24 | 24/24 | 0        | 0                 | 0/3            | grid                        |
| snutt-r08-save-light-ios-기본                 | 10     | 30/30     | 30/30 | 30/30 | 30/30 | 30/30 | 0        | 0                 | 3/3            | grid                        |
| snutt-r09-shot-light-android-기본             | 11     | 33/33     | 33/33 | 33/33 | 33/33 | 33/33 | 0        | 0                 | 3/3            | grid                        |
| snutt-r10-save-dark-ios-기본                  | 9      | 27/27     | 27/27 | 27/27 | 27/27 | 27/27 | 0        | 0                 | 3/3            | grid                        |
| snutt-r11-shot-dark-ios-기본                  | 11     | 33/33     | 33/33 | 33/33 | 33/33 | 33/33 | 0        | 0                 | 3/3            | grid                        |
| snutt-r12-save-light-android-기본             | 10     | 24/30     | 30/30 | 30/30 | 24/30 | 30/30 | 0        | 0                 | 1/3            | grid                        |
| snutt-r13-shot-light-ios-기본                 | 10     | 30/30     | 30/30 | 30/30 | 30/30 | 30/30 | 0        | 0                 | 3/3            | grid                        |
| snutt-r14-save-dark-android-기본              | 11     | 33/33     | 33/33 | 33/33 | 33/33 | 33/33 | 0        | 0                 | 3/3            | grid                        |
| snutt-r15-shot-dark-android-기본              | 8      | 24/24     | 24/24 | 24/24 | 24/24 | 24/24 | 0        | 0                 | 3/3            | grid                        |
| snutt-r16-save-light-ios-기본                 | 9      | 27/27     | 27/27 | 27/27 | 27/27 | 27/27 | 0        | 0                 | 3/3            | grid                        |
| snutt-r17-shot-light-android-기본             | 10     | 30/30     | 30/30 | 30/30 | 30/30 | 30/30 | 0        | 0                 | 3/3            | grid                        |
| snutt-r18-save-dark-ios-기본                  | 12     | 36/36     | 36/36 | 36/36 | 36/36 | 36/36 | 0        | 0                 | 3/3            | grid                        |
| snutt-s01-shot-light-ios-기본 (tuned)         | 13     | 39/39     | 39/39 | 39/39 | 39/39 | 39/39 | 0        | 0                 | 3/3            | grid                        |
| snutt-s02-save-dark-android-기본              | 9      | 27/27     | 27/27 | 27/27 | 27/27 | 27/27 | 0        | 0                 | 3/3            | grid                        |
| snutt-s03-shot-dark-android-기본              | 6      | 0/18      | 0/18  | 0/18  | 0/18  | 0/18  | 0        | 0                 | 0/3            | whole-after-refused         |
| snutt-s04-save-light-ios-기본                 | 6      | 18/18     | 18/18 | 18/18 | 18/18 | 18/18 | 0        | 0                 | 3/3            | grid                        |
| snutt-s05-shot-light-android-기본 (tuned)     | 14     | 42/42     | 42/42 | 42/42 | 42/42 | 42/42 | 0        | 0                 | 3/3            | grid                        |
| snutt-s06-save-dark-ios-기본 (tuned)          | 12     | 36/36     | 36/36 | 36/36 | 36/36 | 36/36 | 0        | 0                 | 3/3            | grid                        |
| snutt-s07-shot-dark-ios-기본 (tuned)          | 11     | 31/33     | 33/33 | 33/33 | 31/33 | 33/33 | 0        | 0                 | 2/3            | grid                        |
| snutt-s08-save-light-android-기본             | 7      | 9/21      | 21/21 | 21/21 | 9/21  | 21/21 | 0        | 0                 | 0/3            | grid                        |
| snutt-s09-shot-light-ios-기본 (tuned)         | 9      | 27/27     | 27/27 | 27/27 | 27/27 | 27/27 | 0        | 3                 | 3/3            | grid                        |
| snutt-s10-save-dark-android-기본 (tuned)      | 7      | 21/21     | 21/21 | 21/21 | 21/21 | 21/21 | 0        | 0                 | 3/3            | grid, whole-after-refused   |
| snutt-s11-shot-dark-android-기본 (tuned)      | 14     | 42/42     | 42/42 | 42/42 | 42/42 | 42/42 | 0        | 0                 | 3/3            | grid                        |
| snutt-s12-save-light-ios-기본                 | 6      | 18/18     | 18/18 | 18/18 | 18/18 | 18/18 | 0        | 0                 | 3/3            | grid                        |

## Failure analysis

Every truth block not all right, and every block invented, grouped by what went wrong. A block can have more than one fault (a wrong name and a wrong room).

| Fault  | Cause                                                                                                                | Blocks | Readings | Pictures                                                                                                                                                                                                                                                                                                                                                    |
| ------ | -------------------------------------------------------------------------------------------------------------------- | ------ | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| missed | not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day) | 25     | 4        | everytime-s10-shot-dark-android-기본, snutt-s03-shot-dark-android-기본                                                                                                                                                                                                                                                                                      |
| missed | the reading failed                                                                                                   | 14     | 2        | everytime-s10-shot-dark-android-기본                                                                                                                                                                                                                                                                                                                        |
| time   | end off                                                                                                              | 6      | 1        | snutt-r01-shot-light-android-기본                                                                                                                                                                                                                                                                                                                           |
| name   | only spaces differ                                                                                                   | 36     | 19       | everytime-r01-save-dark-ios-기본, everytime-r04-shot-light-ios-기본, everytime-r13-save-dark-android-기본, everytime-s07-save-light-android-기본, snutt-r01-shot-light-android-기본, snutt-r06-save-dark-android-기본, snutt-r07-shot-dark-android-기본, snutt-r12-save-light-android-기본, snutt-s07-shot-dark-ios-기본, snutt-s08-save-light-android-기본 |
| room   | no room served                                                                                                       | 3      | 3        | snutt-r02-save-dark-ios-기본                                                                                                                                                                                                                                                                                                                                |

<details><summary>Every fault, by reading</summary>

- everytime-r01-save-dark-ios-기본.1 (grid):
  - name (only spaces differ): 시민경제교육과시장경제 monday 11:00–13:50 11-215 read "시민경제교육과 시장경제"
- everytime-r01-save-dark-ios-기본.2 (grid):
  - name (only spaces differ): 시민경제교육과시장경제 monday 11:00–13:50 11-215 read "시민경제교육과 시장경제"
- everytime-r01-save-dark-ios-기본.3 (grid):
  - name (only spaces differ): 시민경제교육과시장경제 monday 11:00–13:50 11-215 read "시민경제교육과 시장경제"
- everytime-r04-shot-light-ios-기본.3 (grid):
  - name (only spaces differ): 성의 철학과 성윤리 tuesday 14:00–15:15 43-1-201 read "성의 철학과 성 윤리"
  - name (only spaces differ): 성의 철학과 성윤리 thursday 14:00–15:15 43-1-201 read "성의 철학과 성 윤리"
- everytime-r13-save-dark-android-기본.1 (grid):
  - name (only spaces differ): 원자핵공학 학사논문연구 1 tuesday 13:30–15:20 36-106A read "원자핵공학학사논문연구 1"
- everytime-s07-save-light-android-기본.1 (grid):
  - name (only spaces differ): 자연언어처리개론 monday 17:00–18:15 301-203 read "자연언어처리 개론"
  - name (only spaces differ): 자연언어처리개론 wednesday 17:00–18:15 301-203 read "자연언어처리 개론"
- everytime-s07-save-light-android-기본.2 (grid):
  - name (only spaces differ): 자연언어처리개론 monday 17:00–18:15 301-203 read "자연언어처리 개론"
  - name (only spaces differ): 자연언어처리개론 wednesday 17:00–18:15 301-203 read "자연언어처리 개론"
- everytime-s10-shot-dark-android-기본.1 (whole-after-refused):
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): 음악과 사회 monday 13:00–14:15
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): 소프트웨어 개발의 원리와 실습 monday 15:30–16:45
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): 컴퓨터 신기술 특강 tuesday 11:00–12:15
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): 음악과 사회 wednesday 13:00–14:15
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): 소프트웨어 개발의 원리와 실습 wednesday 15:30–16:45
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): 소프트웨어 개발의 원리와 실습 wednesday 19:00–20:50
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): 컴퓨터 신기술 특강 thursday 11:00–12:15
- everytime-s10-shot-dark-android-기본.2 (failed):
  - missed (the reading failed): 음악과 사회 monday 13:00–14:15
  - missed (the reading failed): 소프트웨어 개발의 원리와 실습 monday 15:30–16:45
  - missed (the reading failed): 컴퓨터 신기술 특강 tuesday 11:00–12:15
  - missed (the reading failed): 음악과 사회 wednesday 13:00–14:15
  - missed (the reading failed): 소프트웨어 개발의 원리와 실습 wednesday 15:30–16:45
  - missed (the reading failed): 소프트웨어 개발의 원리와 실습 wednesday 19:00–20:50
  - missed (the reading failed): 컴퓨터 신기술 특강 thursday 11:00–12:15
- everytime-s10-shot-dark-android-기본.3 (failed):
  - missed (the reading failed): 음악과 사회 monday 13:00–14:15
  - missed (the reading failed): 소프트웨어 개발의 원리와 실습 monday 15:30–16:45
  - missed (the reading failed): 컴퓨터 신기술 특강 tuesday 11:00–12:15
  - missed (the reading failed): 음악과 사회 wednesday 13:00–14:15
  - missed (the reading failed): 소프트웨어 개발의 원리와 실습 wednesday 15:30–16:45
  - missed (the reading failed): 소프트웨어 개발의 원리와 실습 wednesday 19:00–20:50
  - missed (the reading failed): 컴퓨터 신기술 특강 thursday 11:00–12:15
- snutt-r01-shot-light-android-기본.1 (grid):
  - name (only spaces differ): 시민경제교육과시장경제 monday 11:00–13:50 11-215 read "시민경제교육 과시장경제"
- snutt-r01-shot-light-android-기본.3 (whole-after-refused):
  - time (end off): 시민경제교육과시장경제 monday 11:00–13:50 11-215 read 11:00–13:40
  - time (end off): 사회와 법률 monday 14:00–16:50 11-215 read 14:00–16:40
  - time (end off): 정치와 사회 wednesday 10:00–12:50 11-215 read 10:00–12:40
  - time (end off): 통합사회교육론 wednesday 17:00–19:50 10-105 read 17:00–19:40
  - time (end off): 사회와철학 thursday 14:00–16:50 11-215 read 14:00–16:40
  - time (end off): 학교폭력예방 및 학생의 이해 thursday 09:00–10:50 10-105 read 09:00–10:40
- snutt-r02-save-dark-ios-기본.1 (grid):
  - room (no room served): 초급중국어 2 wednesday 18:00–18:50 3-105/3-106 read -
- snutt-r02-save-dark-ios-기본.2 (grid):
  - room (no room served): 초급중국어 2 wednesday 18:00–18:50 3-105/3-106 read -
- snutt-r02-save-dark-ios-기본.3 (grid):
  - room (no room served): 초급중국어 2 wednesday 18:00–18:50 3-105/3-106 read -
- snutt-r06-save-dark-android-기본.1 (grid):
  - name (only spaces differ): 커뮤니케이션학 입문 wednesday 15:00–17:50 64-201 read "커뮤니케이션학입문"
- snutt-r06-save-dark-android-기본.2 (grid):
  - name (only spaces differ): 커뮤니케이션학 입문 wednesday 15:00–17:50 64-201 read "커뮤니케이션학입문"
- snutt-r07-shot-dark-android-기본.1 (grid):
  - name (only spaces differ): 미학졸업논문지도 monday 15:30–18:20 8-301 read "미학졸업논문 지도"
- snutt-r07-shot-dark-android-기본.2 (grid):
  - name (only spaces differ): 미학졸업논문지도 monday 15:30–18:20 8-301 read "미학졸업논문 지도"
- snutt-r07-shot-dark-android-기본.3 (grid):
  - name (only spaces differ): 미학졸업논문지도 monday 15:30–18:20 8-301 read "미학졸업논문 지도"
- snutt-r12-save-light-android-기본.1 (grid):
  - name (only spaces differ): 이론(화성·대위·분석)6 wednesday 10:00–11:50 53-218 read "이론(화성·대위· 분석)6"
  - name (only spaces differ): 이론(화성·대위·분석)2 wednesday 12:00–13:50 53-218 read "이론(화성·대위· 분석)2"
- snutt-r12-save-light-android-기본.2 (grid):
  - name (only spaces differ): 라이브 일렉트로닉 뮤직 2 tuesday 15:00–16:50 220-413 read "라이브일렉트로닉 뮤직 2"
  - name (only spaces differ): 라이브 일렉트로닉 뮤직 2 tuesday 17:00–17:50 220-413 read "라이브일렉트로닉 뮤직 2"
  - name (only spaces differ): 이론(화성·대위·분석)6 wednesday 10:00–11:50 53-218 read "이론(화성·대위· 분석)6"
  - name (only spaces differ): 이론(화성·대위·분석)2 wednesday 12:00–13:50 53-218 read "이론(화성·대위· 분석)2"
- snutt-s03-shot-dark-android-기본.1 (whole-after-refused):
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): 러시아명작의 이해 monday 12:00–14:50
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): (공유)학부생 연구 인턴 monday 18:00–19:50
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): (공유)학부생 연구 인턴 tuesday 18:00–19:50
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): 러시아명작의 이해 wednesday 12:00–14:50
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): (공유)학부생 연구 인턴 wednesday 18:00–19:50
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): 러시아명작의 이해 friday 12:00–14:50
- snutt-s03-shot-dark-android-기본.2 (whole-after-refused):
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): 러시아명작의 이해 monday 12:00–14:50
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): (공유)학부생 연구 인턴 monday 18:00–19:50
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): (공유)학부생 연구 인턴 tuesday 18:00–19:50
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): 러시아명작의 이해 wednesday 12:00–14:50
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): (공유)학부생 연구 인턴 wednesday 18:00–19:50
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): 러시아명작의 이해 friday 12:00–14:50
- snutt-s03-shot-dark-android-기본.3 (whole-after-refused):
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): 러시아명작의 이해 monday 12:00–14:50
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): (공유)학부생 연구 인턴 monday 18:00–19:50
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): (공유)학부생 연구 인턴 tuesday 18:00–19:50
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): 러시아명작의 이해 wednesday 12:00–14:50
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): (공유)학부생 연구 인턴 wednesday 18:00–19:50
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): 러시아명작의 이해 friday 12:00–14:50
- snutt-s07-shot-dark-ios-기본.1 (grid):
  - name (only spaces differ): 자연언어처리 개론 monday 17:00–18:15 301-203 read "자연언어처리개론"
  - name (only spaces differ): 자연언어처리 개론 wednesday 17:00–18:15 301-203 read "자연언어처리개론"
- snutt-s08-save-light-android-기본.1 (grid):
  - name (only spaces differ): 인공지능시스템설계 프로젝트 monday 15:00–17:50 301-207 read "인공지능시스템 설계 프로젝트"
  - name (only spaces differ): 인공지능시스템설계 프로젝트 tuesday 15:00–17:50 301-207 read "인공지능시스템 설계 프로젝트"
  - name (only spaces differ): 인공지능시스템설계 프로젝트 wednesday 15:00–17:50 301-207 read "인공지능시스템 설계 프로젝트"
  - name (only spaces differ): 인공지능시스템설계 프로젝트 thursday 15:00–17:50 301-207 read "인공지능시스템 설계 프로젝트"
- snutt-s08-save-light-android-기본.2 (grid):
  - name (only spaces differ): 인공지능시스템설계 프로젝트 monday 15:00–17:50 301-207 read "인공지능시스템 설계 프로젝트"
  - name (only spaces differ): 인공지능시스템설계 프로젝트 tuesday 15:00–17:50 301-207 read "인공지능시스템 설계 프로젝트"
  - name (only spaces differ): 인공지능시스템설계 프로젝트 wednesday 15:00–17:50 301-207 read "인공지능시스템 설계 프로젝트"
  - name (only spaces differ): 인공지능시스템설계 프로젝트 thursday 15:00–17:50 301-207 read "인공지능시스템 설계 프로젝트"
- snutt-s08-save-light-android-기본.3 (grid):
  - name (only spaces differ): 인공지능시스템설계 프로젝트 monday 15:00–17:50 301-207 read "인공지능시스템 설계 프로젝트"
  - name (only spaces differ): 인공지능시스템설계 프로젝트 tuesday 15:00–17:50 301-207 read "인공지능시스템 설계 프로젝트"
  - name (only spaces differ): 인공지능시스템설계 프로젝트 wednesday 15:00–17:50 301-207 read "인공지능시스템 설계 프로젝트"
  - name (only spaces differ): 인공지능시스템설계 프로젝트 thursday 15:00–17:50 301-207 read "인공지능시스템 설계 프로젝트"
- snutt-s09-shot-light-ios-기본.1 (grid):
  - set aside (weekend): (공유)학부생 연구 인턴 saturday 09:00–10:50 -
- snutt-s09-shot-light-ios-기본.2 (grid):
  - set aside (weekend): (공유)학부생 연구 인턴 saturday 09:00–10:50 -
- snutt-s09-shot-light-ios-기본.3 (grid):
  - set aside (weekend): (공유)학부생 연구 인턴 saturday 09:00–10:50 -

</details>
