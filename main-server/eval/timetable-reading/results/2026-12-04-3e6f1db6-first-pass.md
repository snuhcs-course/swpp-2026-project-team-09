# Timetable reading metric: the first pass as it came (the rule declared before the run)

**The first pass as it came, under the rule ticket 217 declared before the run:** every block of a failed reading counts as missed. The metric is the figure with the provider-failed readings read again once, under the rule changed after this pass was seen.

The answers in `answers/test-2026-12-2026-12-04-21ed4b02/` were scored on 2026-12-04 with the scorer and the server's checks at commit `3e6f1db6`; no model was called in this scoring.

## Setup

- Model as saved: anthropic/claude-haiku-5.5 ×112, ×8.
- Mode and options as saved: picture {} ×110, ? {} ×10.
- System prompts sent, by hash: 4f4fa3f09d45 ×120, 164650027269 ×120, 62c688df3c17 ×6, 07b1f8edaba0 ×3.
- Saved usage: 249 calls, 1059511 input and 346144 output tokens.
- The prompt version the readings saved: 8d49a9bd2ea5.
- The prompt version of the code now (not necessarily the run's): `8d49a9bd2ea5` over BLOCK_INSTRUCTIONS, END_INSTRUCTIONS, GRID_INSTRUCTIONS, ID_TEXT_INSTRUCTIONS, WHOLE_INSTRUCTIONS.
- Served as the route serves it: `checkedReading` with `placed` and the grid's sides; where a run saved no sides, the grid is found again from the picture by the code now.
- Command: `RUN=test-2026-12-2026-12-04-21ed4b02 pnpm eval:timetable-metric:score` in `main-server/`.

## Pass mark

- All 40 pictures: 86.2% of 1128 truth blocks all right: below the pass mark of 90.0%.
- The 30 untuned pictures: 91.7% of 792 truth blocks all right: at or above the pass mark of 90.0%.

The pass mark, 90% of truth blocks all right over every reading of every picture, is the test set's README's, unchanged.

## Failed readings

Of 120 readings, 10 failed and count every block as missed: 2 cut by the route's 24 s deadline, 8 stopped by a provider's call that returned no HTTP status, 0 for another cause. 0 readings were read again once after a provider's failed call and are counted as read again (each marked `reread`). A User meets a failed reading too, as the route's 503; on this route the server retries a call only on 429 or 529.

## Measures

Each cell is the share with its 95% interval. Shares of blocks and of readings take a percentile bootstrap that draws whole pictures with replacement (10,000 draws, a fixed seed); pass@3 and pass^3 are shares of pictures, with the Wilson score interval.

| Measure                                           | All 40 pictures     | 30 untuned pictures  | Counted over                                                                             |
| ------------------------------------------------- | ------------------- | -------------------- | ---------------------------------------------------------------------------------------- |
| Blocks found (paired with a truth block)          | 89.2% (79.1%–97.2%) | 95.5% (88.1%–100.0%) | truth blocks: 1128 / 792                                                                 |
| Starts right (±5 min)                             | 89.2% (79.1%–97.2%) | 95.5% (88.1%–100.0%) | truth blocks: 1128 / 792                                                                 |
| Ends right (±5 min)                               | 89.2% (79.1%–97.2%) | 95.5% (88.1%–100.0%) | truth blocks: 1128 / 792                                                                 |
| Times right (start and end)                       | 89.2% (79.1%–97.2%) | 95.5% (88.1%–100.0%) | truth blocks: 1128 / 792                                                                 |
| Names right                                       | 86.4% (76.4%–94.5%) | 92.0% (84.1%–97.9%)  | truth blocks: 1128 / 792                                                                 |
| Rooms right                                       | 88.9% (78.9%–96.8%) | 95.1% (87.7%–100.0%) | truth blocks: 1128 / 792                                                                 |
| **Blocks all right**                              | 86.2% (76.2%–94.2%) | 91.7% (83.8%–97.5%)  | truth blocks: 1128 / 792                                                                 |
| Whole timetables all right                        | 70.8% (58.3%–82.5%) | 73.3% (58.9%–86.7%)  | readings: 120 / 90                                                                       |
| pass@3 (a picture read whole right at least once) | 80.0% (65.2%–89.5%) | 80.0% (62.7%–90.5%)  | pictures: 40 / 30                                                                        |
| pass^3 (a picture read whole right every time)    | 57.5% (42.2%–71.5%) | 63.3% (45.5%–78.1%)  | pictures: 40 / 30                                                                        |
| Blocks invented                                   | 0                   | 0                    | blocks served that pair with no truth block                                              |
| Weekend blocks set aside                          | 2                   | 0                    | blocks served on a weekend column the picture shows and its truth leaves out (snutt-s09) |

### By app and by capture

| Slice                            | Pictures of | N pictures | Blocks all right    | Whole timetables    | pass@3              | pass^3              |
| -------------------------------- | ----------- | ---------- | ------------------- | ------------------- | ------------------- | ------------------- |
| App: SNUTT                       | all 40      | 30         | 85.4% (72.8%–94.9%) | 72.2% (57.8%–85.6%) | 80.0% (62.7%–90.5%) | 60.0% (42.3%–75.4%) |
| App: 에브리타임                  | all 40      | 10         | 88.6% (70.6%–98.2%) | 66.7% (40.0%–90.0%) | 80.0% (49.0%–94.3%) | 50.0% (23.7%–76.3%) |
| App: SNUTT                       | 30 untuned  | 23         | 90.6% (80.5%–98.1%) | 73.9% (56.5%–89.9%) | 78.3% (58.1%–90.3%) | 65.2% (44.9%–81.2%) |
| App: 에브리타임                  | 30 untuned  | 7          | 95.5% (91.1%–98.9%) | 71.4% (42.9%–95.2%) | 85.7% (48.7%–97.4%) | 57.1% (25.0%–84.2%) |
| Capture: save (the app's export) | all 40      | 20         | 89.4% (78.8%–97.0%) | 68.3% (50.0%–85.0%) | 80.0% (58.4%–91.9%) | 55.0% (34.2%–74.2%) |
| Capture: shot (screenshot)       | all 40      | 20         | 83.1% (65.5%–96.4%) | 73.3% (55.0%–88.3%) | 80.0% (58.4%–91.9%) | 60.0% (38.7%–78.1%) |
| Capture: save (the app's export) | 30 untuned  | 16         | 89.9% (77.9%–97.8%) | 66.7% (43.8%–85.4%) | 75.0% (50.5%–89.8%) | 56.3% (33.2%–76.9%) |
| Capture: shot (screenshot)       | 30 untuned  | 14         | 93.6% (82.1%–99.5%) | 81.0% (61.9%–97.6%) | 85.7% (60.1%–96.0%) | 71.4% (45.4%–88.3%) |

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
| everytime-r13-save-dark-android-기본          | 10     | 27/30     | 30/30 | 30/30 | 27/30 | 30/30 | 0        | 0                 | 1/3            | grid                        |
| everytime-r16-shot-light-android-기본         | 9      | 27/27     | 27/27 | 27/27 | 27/27 | 27/27 | 0        | 0                 | 3/3            | grid                        |
| everytime-s01-save-dark-android-기본 (tuned)  | 13     | 39/39     | 39/39 | 39/39 | 39/39 | 39/39 | 0        | 0                 | 3/3            | grid                        |
| everytime-s04-shot-light-android-기본         | 6      | 18/18     | 18/18 | 18/18 | 18/18 | 18/18 | 0        | 0                 | 3/3            | grid                        |
| everytime-s07-save-light-android-기본 (tuned) | 12     | 34/36     | 36/36 | 36/36 | 34/36 | 36/36 | 0        | 0                 | 2/3            | grid                        |
| everytime-s10-shot-dark-android-기본 (tuned)  | 7      | 0/21      | 0/21  | 0/21  | 0/21  | 0/21  | 0        | 0                 | 0/3            | whole-after-refused, failed |
| snutt-r01-shot-light-android-기본             | 6      | 17/18     | 18/18 | 18/18 | 17/18 | 18/18 | 0        | 0                 | 2/3            | grid                        |
| snutt-r02-save-dark-ios-기본                  | 11     | 30/33     | 33/33 | 33/33 | 33/33 | 30/33 | 0        | 0                 | 0/3            | grid                        |
| snutt-r03-shot-dark-ios-기본                  | 8      | 24/24     | 24/24 | 24/24 | 24/24 | 24/24 | 0        | 0                 | 3/3            | grid                        |
| snutt-r04-save-light-android-기본             | 10     | 30/30     | 30/30 | 30/30 | 30/30 | 30/30 | 0        | 0                 | 3/3            | grid                        |
| snutt-r05-shot-light-ios-기본                 | 12     | 36/36     | 36/36 | 36/36 | 36/36 | 36/36 | 0        | 0                 | 3/3            | grid                        |
| snutt-r06-save-dark-android-기본              | 5      | 14/15     | 15/15 | 15/15 | 14/15 | 15/15 | 0        | 0                 | 2/3            | grid                        |
| snutt-r07-shot-dark-android-기본              | 8      | 21/24     | 24/24 | 24/24 | 21/24 | 24/24 | 0        | 0                 | 0/3            | grid                        |
| snutt-r08-save-light-ios-기본                 | 10     | 30/30     | 30/30 | 30/30 | 30/30 | 30/30 | 0        | 0                 | 3/3            | grid                        |
| snutt-r09-shot-light-android-기본             | 11     | 33/33     | 33/33 | 33/33 | 33/33 | 33/33 | 0        | 0                 | 3/3            | grid                        |
| snutt-r10-save-dark-ios-기본                  | 9      | 27/27     | 27/27 | 27/27 | 27/27 | 27/27 | 0        | 0                 | 3/3            | grid                        |
| snutt-r11-shot-dark-ios-기본                  | 11     | 33/33     | 33/33 | 33/33 | 33/33 | 33/33 | 0        | 0                 | 3/3            | grid                        |
| snutt-r12-save-light-android-기본             | 10     | 28/30     | 30/30 | 30/30 | 28/30 | 30/30 | 0        | 0                 | 2/3            | grid                        |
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
| snutt-s09-shot-light-ios-기본 (tuned)         | 9      | 18/27     | 18/27 | 18/27 | 18/27 | 18/27 | 0        | 2                 | 2/3            | failed, grid                |
| snutt-s10-save-dark-android-기본 (tuned)      | 7      | 7/21      | 7/21  | 7/21  | 7/21  | 7/21  | 0        | 0                 | 1/3            | grid, failed                |
| snutt-s11-shot-dark-android-기본 (tuned)      | 14     | 0/42      | 0/42  | 0/42  | 0/42  | 0/42  | 0        | 0                 | 0/3            | failed                      |
| snutt-s12-save-light-ios-기본                 | 6      | 0/18      | 0/18  | 0/18  | 0/18  | 0/18  | 0        | 0                 | 0/3            | failed                      |

## Failure analysis

Every truth block not all right, and every block invented, grouped by what went wrong. A block can have more than one fault (a wrong name and a wrong room).

| Fault  | Cause                                                                                                                | Blocks | Readings | Pictures                                                                                                                                                                                                                                                                                                                                                    |
| ------ | -------------------------------------------------------------------------------------------------------------------- | ------ | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| missed | the reading failed                                                                                                   | 90     | 10       | everytime-s10-shot-dark-android-기본, snutt-s09-shot-light-ios-기본, snutt-s10-save-dark-android-기본, snutt-s11-shot-dark-android-기본, snutt-s12-save-light-ios-기본                                                                                                                                                                                      |
| missed | not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day) | 32     | 5        | everytime-s10-shot-dark-android-기본, snutt-s03-shot-dark-android-기본                                                                                                                                                                                                                                                                                      |
| name   | only spaces differ                                                                                                   | 31     | 17       | everytime-r01-save-dark-ios-기본, everytime-r04-shot-light-ios-기본, everytime-r13-save-dark-android-기본, everytime-s07-save-light-android-기본, snutt-r01-shot-light-android-기본, snutt-r06-save-dark-android-기본, snutt-r07-shot-dark-android-기본, snutt-r12-save-light-android-기본, snutt-s07-shot-dark-ios-기본, snutt-s08-save-light-android-기본 |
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
  - name (only spaces differ): 원자로 수치해석과 설계 monday 11:00–12:15 36-106A read "원자로수치해석과설계"
  - name (only spaces differ): 원자로 수치해석과 설계 wednesday 11:00–12:15 36-106A read "원자로수치해석과설계"
- everytime-r13-save-dark-android-기본.3 (grid):
  - name (only spaces differ): 원자핵공학 학사논문연구 1 tuesday 13:30–15:20 36-106A read "원자핵공학학사논문연구 1"
- everytime-s07-save-light-android-기본.3 (grid):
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
- everytime-s10-shot-dark-android-기본.2 (whole-after-refused):
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): 음악과 사회 monday 13:00–14:15
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): 소프트웨어 개발의 원리와 실습 monday 15:30–16:45
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): 컴퓨터 신기술 특강 tuesday 11:00–12:15
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): 음악과 사회 wednesday 13:00–14:15
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): 소프트웨어 개발의 원리와 실습 wednesday 15:30–16:45
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): 소프트웨어 개발의 원리와 실습 wednesday 19:00–20:50
  - missed (not served: the whole picture read after the grid mapping was refused; a block there left out by the checks (no-day)): 컴퓨터 신기술 특강 thursday 11:00–12:15
- everytime-s10-shot-dark-android-기본.3 (failed):
  - missed (the reading failed): 음악과 사회 monday 13:00–14:15
  - missed (the reading failed): 소프트웨어 개발의 원리와 실습 monday 15:30–16:45
  - missed (the reading failed): 컴퓨터 신기술 특강 tuesday 11:00–12:15
  - missed (the reading failed): 음악과 사회 wednesday 13:00–14:15
  - missed (the reading failed): 소프트웨어 개발의 원리와 실습 wednesday 15:30–16:45
  - missed (the reading failed): 소프트웨어 개발의 원리와 실습 wednesday 19:00–20:50
  - missed (the reading failed): 컴퓨터 신기술 특강 thursday 11:00–12:15
- snutt-r01-shot-light-android-기본.3 (grid):
  - name (only spaces differ): 시민경제교육과시장경제 monday 11:00–13:50 11-215 read "시민경제교육 과시장경제"
- snutt-r02-save-dark-ios-기본.1 (grid):
  - room (no room served): 초급중국어 2 wednesday 18:00–18:50 3-105/3-106 read -
- snutt-r02-save-dark-ios-기본.2 (grid):
  - room (no room served): 초급중국어 2 wednesday 18:00–18:50 3-105/3-106 read -
- snutt-r02-save-dark-ios-기본.3 (grid):
  - room (no room served): 초급중국어 2 wednesday 18:00–18:50 3-105/3-106 read -
- snutt-r06-save-dark-android-기본.3 (grid):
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
- snutt-s09-shot-light-ios-기본.1 (failed):
  - missed (the reading failed): 딥러닝의 기초 monday 09:30–10:45
  - missed (the reading failed): 하드웨어시스템설계 monday 13:30–15:20
  - missed (the reading failed): 컴퓨팅 살펴보기 tuesday 13:00–13:50
  - missed (the reading failed): 운영체제 tuesday 14:00–15:15
  - missed (the reading failed): 딥러닝의 기초 wednesday 09:30–10:45
  - missed (the reading failed): 하드웨어시스템설계 wednesday 13:30–15:20
  - missed (the reading failed): 운영체제 thursday 14:00–15:15
  - missed (the reading failed): 정보 보호 및 블록체인 개론 friday 10:00–12:50
  - missed (the reading failed): 창의적통합설계2 friday 13:00–18:50
- snutt-s09-shot-light-ios-기본.2 (grid):
  - set aside (weekend): (공유)학부생 연구 인턴 saturday 09:00–10:50 -
- snutt-s09-shot-light-ios-기본.3 (grid):
  - set aside (weekend): (공유)학부생 연구 인턴 saturday 09:00–10:50 -
- snutt-s10-save-dark-android-기본.2 (failed):
  - missed (the reading failed): 음악과 사회 monday 13:00–14:15
  - missed (the reading failed): 소프트웨어 개발의 원리와 실습 monday 15:30–16:45
  - missed (the reading failed): 컴퓨터 신기술 특강 tuesday 11:00–12:15
  - missed (the reading failed): 음악과 사회 wednesday 13:00–14:15
  - missed (the reading failed): 소프트웨어 개발의 원리와 실습 wednesday 15:30–16:45
  - missed (the reading failed): 소프트웨어 개발의 원리와 실습 wednesday 19:00–20:50
  - missed (the reading failed): 컴퓨터 신기술 특강 thursday 11:00–12:15
- snutt-s10-save-dark-android-기본.3 (failed):
  - missed (the reading failed): 음악과 사회 monday 13:00–14:15
  - missed (the reading failed): 소프트웨어 개발의 원리와 실습 monday 15:30–16:45
  - missed (the reading failed): 컴퓨터 신기술 특강 tuesday 11:00–12:15
  - missed (the reading failed): 음악과 사회 wednesday 13:00–14:15
  - missed (the reading failed): 소프트웨어 개발의 원리와 실습 wednesday 15:30–16:45
  - missed (the reading failed): 소프트웨어 개발의 원리와 실습 wednesday 19:00–20:50
  - missed (the reading failed): 컴퓨터 신기술 특강 thursday 11:00–12:15
- snutt-s11-shot-dark-android-기본.1 (failed):
  - missed (the reading failed): 수학 2 monday 11:00–11:50
  - missed (the reading failed): 물리학 2 monday 12:30–13:45
  - missed (the reading failed): 프로그래밍연습 monday 16:00–17:50
  - missed (the reading failed): 회계원리 tuesday 11:00–12:15
  - missed (the reading failed): 이산수학 tuesday 14:00–15:15
  - missed (the reading failed): 수학 2 wednesday 11:00–11:50
  - missed (the reading failed): 물리학 2 wednesday 12:30–13:45
  - missed (the reading failed): 축구 wednesday 15:00–16:50
  - missed (the reading failed): 프로그래밍연습 wednesday 18:30–20:20
  - missed (the reading failed): 회계원리 thursday 11:00–12:15
  - missed (the reading failed): 이산수학 thursday 14:00–15:15
  - missed (the reading failed): 물리학실험 2 thursday 16:00–17:50
  - missed (the reading failed): 수학연습 2 friday 10:00–11:50
  - missed (the reading failed): 대학 글쓰기 1 friday 14:00–16:50
- snutt-s11-shot-dark-android-기본.2 (failed):
  - missed (the reading failed): 수학 2 monday 11:00–11:50
  - missed (the reading failed): 물리학 2 monday 12:30–13:45
  - missed (the reading failed): 프로그래밍연습 monday 16:00–17:50
  - missed (the reading failed): 회계원리 tuesday 11:00–12:15
  - missed (the reading failed): 이산수학 tuesday 14:00–15:15
  - missed (the reading failed): 수학 2 wednesday 11:00–11:50
  - missed (the reading failed): 물리학 2 wednesday 12:30–13:45
  - missed (the reading failed): 축구 wednesday 15:00–16:50
  - missed (the reading failed): 프로그래밍연습 wednesday 18:30–20:20
  - missed (the reading failed): 회계원리 thursday 11:00–12:15
  - missed (the reading failed): 이산수학 thursday 14:00–15:15
  - missed (the reading failed): 물리학실험 2 thursday 16:00–17:50
  - missed (the reading failed): 수학연습 2 friday 10:00–11:50
  - missed (the reading failed): 대학 글쓰기 1 friday 14:00–16:50
- snutt-s11-shot-dark-android-기본.3 (failed):
  - missed (the reading failed): 수학 2 monday 11:00–11:50
  - missed (the reading failed): 물리학 2 monday 12:30–13:45
  - missed (the reading failed): 프로그래밍연습 monday 16:00–17:50
  - missed (the reading failed): 회계원리 tuesday 11:00–12:15
  - missed (the reading failed): 이산수학 tuesday 14:00–15:15
  - missed (the reading failed): 수학 2 wednesday 11:00–11:50
  - missed (the reading failed): 물리학 2 wednesday 12:30–13:45
  - missed (the reading failed): 축구 wednesday 15:00–16:50
  - missed (the reading failed): 프로그래밍연습 wednesday 18:30–20:20
  - missed (the reading failed): 회계원리 thursday 11:00–12:15
  - missed (the reading failed): 이산수학 thursday 14:00–15:15
  - missed (the reading failed): 물리학실험 2 thursday 16:00–17:50
  - missed (the reading failed): 수학연습 2 friday 10:00–11:50
  - missed (the reading failed): 대학 글쓰기 1 friday 14:00–16:50
- snutt-s12-save-light-ios-기본.1 (failed):
  - missed (the reading failed): 시스템소프트웨어특강 (기계학습에 쓰인 확률적 방법론… monday 09:30–10:45
  - missed (the reading failed): 해석개론 2 tuesday 12:30–13:45
  - missed (the reading failed): 시스템소프트웨어특강 (기계학습에 쓰인 확률적 방법론… wednesday 09:30–10:45
  - missed (the reading failed): 해석개론 2 thursday 12:30–13:45
  - missed (the reading failed): 스튜디오 뮤직 메이킹 (로직, 사운드 디자인) 입문 friday 13:00–13:50
  - missed (the reading failed): 스튜디오 뮤직 메이킹 (로직, 사운드 디자인) 입문 friday 14:00–15:50
- snutt-s12-save-light-ios-기본.2 (failed):
  - missed (the reading failed): 시스템소프트웨어특강 (기계학습에 쓰인 확률적 방법론… monday 09:30–10:45
  - missed (the reading failed): 해석개론 2 tuesday 12:30–13:45
  - missed (the reading failed): 시스템소프트웨어특강 (기계학습에 쓰인 확률적 방법론… wednesday 09:30–10:45
  - missed (the reading failed): 해석개론 2 thursday 12:30–13:45
  - missed (the reading failed): 스튜디오 뮤직 메이킹 (로직, 사운드 디자인) 입문 friday 13:00–13:50
  - missed (the reading failed): 스튜디오 뮤직 메이킹 (로직, 사운드 디자인) 입문 friday 14:00–15:50
- snutt-s12-save-light-ios-기본.3 (failed):
  - missed (the reading failed): 시스템소프트웨어특강 (기계학습에 쓰인 확률적 방법론… monday 09:30–10:45
  - missed (the reading failed): 해석개론 2 tuesday 12:30–13:45
  - missed (the reading failed): 시스템소프트웨어특강 (기계학습에 쓰인 확률적 방법론… wednesday 09:30–10:45
  - missed (the reading failed): 해석개론 2 thursday 12:30–13:45
  - missed (the reading failed): 스튜디오 뮤직 메이킹 (로직, 사운드 디자인) 입문 friday 13:00–13:50
  - missed (the reading failed): 스튜디오 뮤직 메이킹 (로직, 사운드 디자인) 입문 friday 14:00–15:50

</details>
