# Timetable OCR fixtures

The four reference screenshots of P13, the five of P15-52 and the one of P05 ticket 92 (below), and what the native OCR module (`modules/snu-now-ocr`) returned for each, saved
from the Android emulator. The phone's own reading pipeline (P13 ticket 02), removed in P06 ticket 212, was tested on them; the grid the phone sends and the server's evaluation still use them. Their owner agreed on 2026-10-18 that
they be committed to this public repository.

| Screenshot        | App        | Original file                         | Lines | Words |
| ----------------- | ---------- | ------------------------------------- | ----- | ----- |
| `everytime-1.png` | 에브리타임 | `KakaoTalk_20261018_010503540.png`    | 42    | 59    |
| `snutt-1.png`     | SNUTT      | `KakaoTalk_20261018_010503540_01.png` | 54    | 61    |
| `snutt-2.png`     | SNUTT      | `KakaoTalk_20261018_010503540_02.png` | 48    | 63    |
| `snutt-3.png`     | SNUTT      | `KakaoTalk_20261018_010503540_03.png` | 42    | 49    |

Each screenshot is 1320 × 2868 pixels from an iPhone. `<name>.json` is the module's answer unchanged
(`NativeOcrResult` in `src/features/timetable-ocr/native-ocr.ts`): the lines and words with their boxes in the
screenshot's pixels and their confidences, and `pixels`, a 330 × 717 copy with `scale` 4. Prettier formatted the JSON; the values are as the module returned
them, except as the next section says.

## The grade card covered

`everytime-1.png`, `everytime-2.png` and `everytime-dark-1.png` showed 에브리타임's 학점계산기 card below the grid (an
average grade and earned credits). On 2026-11-18 (P15-52 review) the card was covered in each with a flat rectangle of
the page's own background colour, the picture's size unchanged: rows 2100–2371 of `everytime-1.png`, 1270–1520 of
`everytime-2.png` and 1084–1340 of `everytime-dark-1.png`, across the whole width. The same rows of `everytime-1.json`'s
pixel copy were made white, and the card's three lines (`학점계산기`, `평균 학점 3.46/4.3`, `5 a 62/130`) were taken out
of its lines; the two `.pixels.json` copies were made again from the covered pictures. The grid the phone finds on each
is the one saved before (`timetable-ocr-grid-geometry.unit.test.ts`), and the pipeline's tests hold their numbers. The
pictures as they were remain in the repository's history.

## Ground truth

`<name>.truth.json` is written by hand from the screenshot, block by block: the day, start and end, the class's name and
the room as printed (`roomLine`), with the building it should link to and the rest (`building`, `room`), and the title.
Starts and ends were read off the picture's pixels against its hour lines. A `note` says where the truth is uncertain:
a block that fades out behind SNUTT's tab bar, or a name cut with `…`. `__tests__/support/timetable-ocr.ts` compares
the pipeline's output with them; `.scratch/iteration-2/P13-timetable-ocr/accuracy.md` reports the result.

## Where they were made

- Saved on 2026-10-18.
- Android emulator, AVD with the system image `system-images;android-35;google_apis;x86_64`: Android 15, API level 35,
  x86_64, on an x86_64 Linux computer with KVM.
- A development build of the app with `x86_64` (`ANDROID_X86_64=1`), React Native 0.86.3, Expo SDK 57.
- ML Kit: `com.google.mlkit:text-recognition-korean` 16.0.1 with its bundled model, which brings in
  `play-services-mlkit-text-recognition-common` 19.1.0.
- The module as of commit `86b8171`, before it applied EXIF orientation and sampled very large images. Neither
  changes a 1320 × 2868 PNG screenshot, so the answer would be the same today.
- Every confidence is a number: Android's ML Kit gives one for every line and word. On iOS the same answer would have
  `confidence: null` everywhere (see `modules/snu-now-ocr/README.md`).

## Making them again

They cannot be made again from the app any more: the developer screen `/ocr-check` that saved the module's answer was
removed with the phone's own reader (P06 ticket 212). The files stay as they were saved; the phone's grid and the
server's reading are tested on them.

## The five screenshots of P15-52

Copies of iPhone screenshots, 921 × 2000 pixels, given on 2026-11-18 as ones the app had read badly in use. Their
owner agreed on 2026-11-18 that they be committed to this public repository. No device run was made for
P15-52, so they have no saved ML Kit output (`<name>.json`); `__tests__/support/timetable-ocr-new.ts` stands in only
the day letters and hour labels, at boxes measured on the pictures, so that the pipeline's pixel half runs on them.

| Screenshot             | App        | Theme                    | What makes it hard                                                             |
| ---------------------- | ---------- | ------------------------ | ------------------------------------------------------------------------------ |
| `everytime-2.png`      | 에브리타임 | light                    | a 12-hour axis 9 … 6; blocks ending at 12:15 and 13:45; a card below the grid  |
| `everytime-dark-1.png` | 에브리타임 | dark                     | a 12-hour axis 9 … 4; starts at 9:30 and 15:30; `프로그래밍의 원 / 리`         |
| `snutt-4.png`          | SNUTT      | light                    | names wrapped over two lines; the floating tab bar over 18:00                  |
| `snutt-dark-1.png`     | SNUTT      | dark                     | 9 … 21; a block without a room; one name in two rooms; a block of 14:00–16:50  |
| `snutt-grey-1.png`     | SNUTT      | grey, focus-mode overlay | the overlay covers the title and 금; `컴퓨터프로그래 / 밍`; a block fading out |

`<name>.truth.json` is written as P13's are: each block's day, start and end read off the picture's pixels against its
hour lines, the name as printed with wrapped lines joined as they read, and the room as printed. A `note` says where a
name was wrapped or where the end is read by eye (the block fading behind SNUTT's tab bar in `snutt-grey-1`).

## The screenshot of P05 ticket 92

`everytime-dark-2.png` is a copy of a phone screenshot, 1032 × 2000 pixels, given on 2026-11-28 as one whose Friday
class the app could not add. Its owner agreed on 2026-11-29 that it be committed to this public repository. It shows the
timetable's title, class names and rooms only; nothing was masked. It was a WebP, saved here as PNG, its pixels
unchanged and nothing cropped.

| Screenshot             | App        | Theme | What makes it hard                                                                         |
| ---------------------- | ---------- | ----- | ------------------------------------------------------------------------------------------ |
| `everytime-dark-2.png` | 에브리타임 | dark  | Friday's one block at the picture's right edge, its long name over seven lines, cut with … |

`everytime-dark-2.pixels.json` is its small copy, made by `main-server/eval/timetable-reading/pixels.ts`, and
`everytime-dark-2.truth.json` its ground truth, written as the others are. The server's model's answer on it is
`main-server/test/fixtures/timetable/everytime-dark-2.answer.json`.
