# 211: A class's name may have 100 characters

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; the PR waits for review)

Native files: none. Database: no migration; `timetable_classes.course_name` is `text` with no length. Releases: the main server first, then an app OTA update. An app before this ticket still stops the field at 30; a main server before it refuses a name past 30, which the new app shows as "과목명은 100자까지 쓸 수 있어요".

## What happens now

The 수업 수정 screen's 과목명 field stops at 30 characters, and the main server refuses a name past 30. A real SNU course name with a bracketed subtitle runs past it: "인공지능특강 (멀티모달 인공지능을 위한 파운데이션 모델과 피지컬 월드)" lost its closing bracket. A timetable screenshot's reading, on the phone and on the server, cut such a name to 30 as well.

## What changes

| Place                                                                   | Was                                                 | Now                                                                                                        |
| ----------------------------------------------------------------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Main server, `saveClassSchema.courseName`                               | trim, 1 to 30                                       | trim, 1 to `CLASS_NAME_LENGTH` = 100 (`save-class.dto.ts`)                                                 |
| Main server's timetable reading (`reading-checks.ts`, `second-look.ts`) | its own `NAME_LENGTH` = 30: a longer name cut to 30 | `CLASS_NAME_LENGTH`: cut to 100                                                                            |
| App, 과목명 field                                                       | `maxLength={30}`                                    | `maxLength={CLASS_NAME_LENGTH}` = 100 (`version-checks.ts`)                                                |
| App, a new version's check (`version-checks.ts`)                        | cut to 30                                           | cut to 100                                                                                                 |
| App, the phone's reader (`block-text.ts`)                               | its own `NAME_LENGTH` = 30                          | `CLASS_NAME_LENGTH`                                                                                        |
| App, a save refused for its course name (400 naming `courseName`)       | "저장하지 못했어요. 다시 시도해 주세요"             | "과목명은 100자까지 쓸 수 있어요"                                                                          |
| Where the name is drawn in one line                                     | —                                                   | unchanged: 시간표's list, 오늘, the Quest list rows and the 내 정보 week already clip with `numberOfLines` |

Why 100: the repository holds no list of SNU course names to measure. The 53 names in the timetable screenshots of the tests run to 37 characters, one of them already cut with `…`. An English title with a subtitle can pass 60, so 60 was raised to 100 before review.

Drawn in one line and clipped at any length: the Quest list rows (`list-row.tsx`), the map card's title (`card-head.tsx`, one line with `…`), a class's mark on the map (`shortTitle`), 시간표's list, and the 내 정보 week's block (`week-grid.tsx`, its lines). A room's head draws a Quest's title over as many lines as it needs, but no class has a room.

Left as they are: a room stays at 20 characters (the rooms read so far are at most 9, such as `302-311-1`), and a class at 10 times. A class has no professor field. The version names' 20 (`versions.ts`, `import-plan.ts`) are not class names.

## Acceptance

- [x] `main-server/test/timetable-classes.integration.test.ts`: a 100-character name and the 39-character real name save; 101 is refused with 400 naming `courseName`.
- [x] `main-server/test/timetable-reading-checks.unit.test.ts`, `timetable-reading-everytime-dark-2.unit.test.ts`: the reading keeps the long 에브리타임 name whole up to 100 and cuts past it.
- [x] `mobile/__tests__/timetable.integration.test.tsx`: the 과목명 field takes 100 characters and no more; a save refused for its course name says "과목명은 100자까지 쓸 수 있어요".
- [x] `mobile/__tests__/timetable-import-plan.unit.test.ts`, `timetable-ocr-text.unit.test.ts`, `timetable-versions-refused.integration.test.ts`: the phone's reader and a new version's check cut at 100.
- [ ] Not checked on a phone.

## Comments

### Agent usage (2026-12-03)

- Agent time: about 40 min (an estimate), one session, much of it waiting on test runs. No subagents.
- Tokens: the app does not report the split for this session. Estimate: about 3M input in total, nearly all of it cache reads, about 0.1M cache writes, and about 25,000 output.
