# The 2026-12 timetable test set

40 pictures of weekly timetables from SNUTT and 에브리타임, with a hand-checked truth for each, gathered by the collection guide of 2026-12-03 (ticket P06-215). None of the pictures was used to choose a rule, prompt or check of the timetable reading before the check run of 2026-12-03. Two limits on that:

- Ten of the 40 pictures show timetables the reading was tuned on earlier, captured anew: the old fixtures in `mobile/__tests__/fixtures/timetable-ocr/`. The same blocks: s01 (everytime-2), s05 (snutt-grey-1), s06 (everytime-dark-1), s10 (snutt-3) and s11 (snutt-dark-1), in both apps' pictures where both exist. Close to them: s07 (within everytime-1) and s09 (within snutt-1). A score is reported on all 40 and on the other 30.
- The room check of P06 ticket 216 was found from the check run on this set, so a score of rooms after it is not from pictures the reading had never met.

## What is in it

|                              | SNUTT | 에브리타임 | All |
| ---------------------------- | ----- | ---------- | --- |
| r01–r18, random timetables   | 18    | 6          | 24  |
| s01–s12, the collector's own | 12    | 4          | 16  |
| All                          | 30    | 10         | 40  |

By device: 19 iPhone, 21 Android. Each picture holds one cell of capture (`shot`, a phone screenshot; `save`, the app's own image export) × mode (`light`, `dark`) × device (`ios`, `android`), the cells turning by number so that every pair of values is covered (the guide's section 4). The colour theme is each app's default.

- `<name>.png|jpg`: the picture as the phone saved it, not cropped, resized or re-encoded. iPhone screenshots are 1320 × 2868, iPhone SNUTT exports 1320 × 1980, Android pictures 1080 × 2316; 에브리타임's exports are narrower JPEGs.
- `<name>.truth.json`: the truth, in the format of `mobile/__tests__/fixtures/timetable-ocr/*.truth.json`.
- `seeds.md`: each timetable once, with its courses and meeting times.
- `pick.py`: the draw of r01–r18.

## How the truth was written

The truth is the text printed in that picture, not the course list's name or another picture's. Times of r timetables are the course list's; times of s timetables are read from the hour axis. A name wrapped over lines is joined in reading order; a name cut with "…" keeps the "…", unless the full name is printed on another block of the same picture. `roomLine` is the room as printed, without the note 에브리타임 prints after it, "(무선랜제공)", whole or cut at the block's edge (`36-106A(무선` is `36-106A`), since the app keeps the room without it (P06 ticket 216); `building` is the campus building the room starts with (43-1, 10-1, …), `room` the rest. A block with no room has `null`. Blocks on Saturday are left out (the set covers Monday to Friday). On a picture whose Record shows a weekend column (snutt-s09), the scorer sets aside as many blocks read on that day as the picture shows there, so that reading one right is not counted as invented; such a block is never counted right either, and the results count the blocks set aside on a line of their own. A weekend block beyond those, or on any other picture, counts as invented (P06 ticket 217). `title` is the timetable's name printed at the top, or `null` when the picture has none.

A first draft of every file was written by an agent looking at the pictures, and the collector checked it against the pictures, picture by picture, on 2026-12-03. A second person checks it in the pull request.

Visible, and left as it is: the credits total in SNUTT's header, 에브리타임's grade calculator (0 / 4.3) on two pictures, and the titles the collector gave the timetables. No student's name or student number is in any picture. One picture, `snutt-s03-shot-dark-android-기본.jpg`, shows SNUTT's course-detail sheet, which prints the course instructor's name: it is the public course catalogue's, and it is left as it is. The collector agreed that the pictures be committed to this public repository.

## Pass mark, runs and changes

**Pass mark:** 90% of truth blocks all right (time, name and room), over every reading of every picture. It was set on 2026-12-03 before the check run and committed on 2026-12-04 after it (`d57589f9d`), before any metric run.

**Runs:**

| Date       | Code                                                    | Model                             | Readings           | Answers                                                            |
| ---------- | ------------------------------------------------------- | --------------------------------- | ------------------ | ------------------------------------------------------------------ |
| 2026-12-03 | PR 1005's head `d6a08202` (the server finds the blocks) | `claude-haiku-5-5`, Anthropic API | 3 per picture, 120 | [`answers/test-2026-12-t1/`](../answers/test-2026-12-t1/report.md) |

That run checked the set and the scorer. The metric is the run of the scoring ticket, on `5.0/Main` once PR 1005 and P06-216 are merged.

**Frozen:** once this set is merged, no picture or truth file here is changed, replaced or removed. A case may be added, with its own row in the Record and its date. A later change in how the app stores a value is met in the scorer's normalisation, not by editing a truth file. The changes made before the merge are listed here with their date and reason:

- 2026-12-04: 65 rooms in 에브리타임 pictures lost the note printed after them, "(무선랜제공)", whole or cut. The app now stores a room without it (P06-216), so the truth follows the stored form.

Changes after the merge, wording only (no picture or truth file changed):

- 2026-12-04: the sentence on Saturday blocks under "How the truth was written" says how the scorer of P06 ticket 217 treats a block read on a weekend, set aside only where the picture shows that column, instead of "the scorer drops a block read on Saturday or Sunday before it compares".

## Record

| File                                        | Original       | App        | Number | Taken | Mode  | Device  | Theme | Cause                                                                                                              | Notes                                                              |
| ------------------------------------------- | -------------- | ---------- | ------ | ----- | ----- | ------- | ----- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| `everytime-r01-save-dark-ios-기본.jpg`      | `IMG_8319.JPG` | 에브리타임 | r01    | save  | dark  | ios     | 기본  |                                                                                                                    |                                                                    |
| `snutt-r01-shot-light-android-기본.jpg`     | `IMG_8326.JPG` | SNUTT      | r01    | shot  | light | android | 기본  |                                                                                                                    |                                                                    |
| `snutt-r02-save-dark-ios-기본.png`          | `IMG_8314.PNG` | SNUTT      | r02    | save  | dark  | ios     | 기본  |                                                                                                                    | rooms printed 1-207 (list 1-209) and "3-105/3-106"                 |
| `snutt-r03-shot-dark-ios-기본.png`          | `IMG_8312.PNG` | SNUTT      | r03    | shot  | dark  | ios     | 기본  |                                                                                                                    |                                                                    |
| `everytime-r04-shot-light-ios-기본.png`     | `IMG_8310.PNG` | 에브리타임 | r04    | shot  | light | ios     | 기본  |                                                                                                                    |                                                                    |
| `snutt-r04-save-light-android-기본.png`     | `IMG_8341.PNG` | SNUTT      | r04    | save  | light | android | 기본  |                                                                                                                    |                                                                    |
| `snutt-r05-shot-light-ios-기본.png`         | `IMG_8306.PNG` | SNUTT      | r05    | shot  | light | ios     | 기본  |                                                                                                                    | room printed 26-303 (list 26-305)                                  |
| `snutt-r06-save-dark-android-기본.png`      | `IMG_8339.PNG` | SNUTT      | r06    | save  | dark  | android | 기본  |                                                                                                                    |                                                                    |
| `everytime-r07-save-light-ios-기본.jpg`     | `IMG_8311.JPG` | 에브리타임 | r07    | save  | light | ios     | 기본  |                                                                                                                    |                                                                    |
| `snutt-r07-shot-dark-android-기본.jpg`      | `IMG_8332.JPG` | SNUTT      | r07    | shot  | dark  | android | 기본  |                                                                                                                    |                                                                    |
| `snutt-r08-save-light-ios-기본.png`         | `IMG_8308.PNG` | SNUTT      | r08    | save  | light | ios     | 기본  |                                                                                                                    |                                                                    |
| `snutt-r09-shot-light-android-기본.jpg`     | `IMG_8320.JPG` | SNUTT      | r09    | shot  | light | android | 기본  |                                                                                                                    | 골프 and 건강과 삶 not added; rooms on one block only              |
| `everytime-r10-shot-dark-ios-기본.png`      | `IMG_8318.PNG` | 에브리타임 | r10    | shot  | dark  | ios     | 기본  |                                                                                                                    |                                                                    |
| `snutt-r10-save-dark-ios-기본.png`          | `IMG_8315.PNG` | SNUTT      | r10    | save  | dark  | ios     | 기본  |                                                                                                                    | 식품분석실험 not added                                             |
| `snutt-r11-shot-dark-ios-기본.png`          | `IMG_8313.PNG` | SNUTT      | r11    | shot  | dark  | ios     | 기본  |                                                                                                                    |                                                                    |
| `snutt-r12-save-light-android-기본.png`     | `IMG_8340.PNG` | SNUTT      | r12    | save  | light | android | 기본  |                                                                                                                    | room printed 53-218 (list 220-427)                                 |
| `everytime-r13-save-dark-android-기본.jpg`  | `IMG_8324.JPG` | 에브리타임 | r13    | save  | dark  | android | 기본  | the exported image ends at about 17:50; a room and a block are cut                                                 |                                                                    |
| `snutt-r13-shot-light-ios-기본.png`         | `IMG_8307.PNG` | SNUTT      | r13    | shot  | light | ios     | 기본  |                                                                                                                    |                                                                    |
| `snutt-r14-save-dark-android-기본.png`      | `IMG_8338.PNG` | SNUTT      | r14    | save  | dark  | android | 기본  |                                                                                                                    | 대학영어 2: 글쓰기 added in another section (Mon/Wed, 3-105)       |
| `snutt-r15-shot-dark-android-기본.jpg`      | `IMG_8321.JPG` | SNUTT      | r15    | shot  | dark  | android | 기본  |                                                                                                                    |                                                                    |
| `everytime-r16-shot-light-android-기본.jpg` | `IMG_8337.JPG` | 에브리타임 | r16    | shot  | light | android | 기본  |                                                                                                                    |                                                                    |
| `snutt-r16-save-light-ios-기본.png`         | `IMG_8309.PNG` | SNUTT      | r16    | save  | light | ios     | 기본  |                                                                                                                    |                                                                    |
| `snutt-r17-shot-light-android-기본.jpg`     | `IMG_8336.JPG` | SNUTT      | r17    | shot  | light | android | 기본  |                                                                                                                    | one block cut "조리원리및실…", the full name on another            |
| `snutt-r18-save-dark-ios-기본.png`          | `IMG_8316.PNG` | SNUTT      | r18    | save  | dark  | ios     | 기본  |                                                                                                                    | rooms printed 25-104 and 24-112 (list 25-110, 25-105)              |
| `everytime-s01-save-dark-android-기본.jpg`  | `IMG_8331.JPG` | 에브리타임 | s01    | save  | dark  | android | 기본  |                                                                                                                    |                                                                    |
| `snutt-s01-shot-light-ios-기본.png`         | `IMG_8297.PNG` | SNUTT      | s01    | shot  | light | ios     | 기본  |                                                                                                                    |                                                                    |
| `snutt-s02-save-dark-android-기본.png`      | `IMG_8344.PNG` | SNUTT      | s02    | save  | dark  | android | 기본  |                                                                                                                    |                                                                    |
| `snutt-s03-shot-dark-android-기본.jpg`      | `IMG_8330.JPG` | SNUTT      | s03    | shot  | dark  | android | 기본  | grid scrolled (no day header); a course-detail sheet covers it below about 20:00, where the timetable has no class |                                                                    |
| `everytime-s04-shot-light-android-기본.jpg` | `IMG_8335.JPG` | 에브리타임 | s04    | shot  | light | android | 기본  |                                                                                                                    | 2022 winter semester; blocks end at :45                            |
| `snutt-s04-save-light-ios-기본.png`         | `IMG_8298.PNG` | SNUTT      | s04    | save  | light | ios     | 기본  |                                                                                                                    |                                                                    |
| `snutt-s05-shot-light-android-기본.jpg`     | `IMG_8333.JPG` | SNUTT      | s05    | shot  | light | android | 기본  |                                                                                                                    |                                                                    |
| `snutt-s06-save-dark-ios-기본.png`          | `IMG_8299.PNG` | SNUTT      | s06    | save  | dark  | ios     | 기본  |                                                                                                                    |                                                                    |
| `everytime-s07-save-light-android-기본.jpg` | `IMG_8329.JPG` | 에브리타임 | s07    | save  | light | android | 기본  |                                                                                                                    | 컴퓨터프로그래밍 at other times than on SNUTT (likely mis-entered) |
| `snutt-s07-shot-dark-ios-기본.png`          | `IMG_8300.PNG` | SNUTT      | s07    | shot  | dark  | ios     | 기본  |                                                                                                                    | 컴퓨터 프로그래밍: one Wed 19:00–21:00 block, no room              |
| `snutt-s08-save-light-android-기본.png`     | `IMG_8343.PNG` | SNUTT      | s08    | save  | light | android | 기본  |                                                                                                                    |                                                                    |
| `snutt-s09-shot-light-ios-기본.png`         | `IMG_8302.PNG` | SNUTT      | s09    | shot  | light | ios     | 기본  | a Saturday column with one block                                                                                   | the Saturday block is left out of the truth                        |
| `everytime-s10-shot-dark-android-기본.jpg`  | `IMG_8323.JPG` | 에브리타임 | s10    | shot  | dark  | android | 기본  | grid scrolled (no day header)                                                                                      | a room cut "302-311-1(무"                                          |
| `snutt-s10-save-dark-android-기본.png`      | `IMG_8342.PNG` | SNUTT      | s10    | save  | dark  | android | 기본  |                                                                                                                    |                                                                    |
| `snutt-s11-shot-dark-android-기본.jpg`      | `IMG_8334.JPG` | SNUTT      | s11    | shot  | dark  | android | 기본  |                                                                                                                    |                                                                    |
| `snutt-s12-save-light-ios-기본.png`         | `IMG_8304.PNG` | SNUTT      | s12    | save  | light | ios     | 기본  |                                                                                                                    | one name cut with "…" on both blocks                               |
