/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-18  Opus 5.5   prompted by TaeHyun79
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { useQueryClient } from '@tanstack/react-query';
import { File, Paths } from 'expo-file-system';
import { launchImageLibraryAsync } from 'expo-image-picker';
import { useCallback, useRef, useState } from 'react';
import { apiClient } from '@/api/client';
import { ApiError } from '@/api/errors';
import { classesQuery, placesQuery } from '@/api/queries';
import type { Place } from '@/api/types';
import { type NoticeOptions, useToast } from '@/design-system';
import type { TimetableVersions } from '@/features/timetable/use-versions';
import { MOST_VERSIONS, readVersions } from '@/features/timetable/versions';
import { agreeToReading, readingAgreed } from '@/storage/reading-notice';
import { type ImportPlan, importPlan, MOST_IMPORTED } from './import-plan';
import { printReading, type ReadingTiming } from './reading-timing';
import { type Reading, readingFromServer } from './server-reading';
import { type ImportSent, importSent, keepImported } from './import-usage';

// `이미지로 불러오기` (P13 spec, "Importing"; P15-52): a screenshot of a timetable picked from the album is read and
// becomes a new version, which is switched to without leaving the screen (P15 ticket 03). The main server's AI reads it,
// once the User agreed to send it (asked before the first send). The phone does not read it itself (P06 ticket 212):
// when the main server gives no reading, the User is told so and how to go on. The copy the picker may leave in the
// app's cache is deleted once read.

export const READING = '시간표를 읽고 있어요';
export const NOTHING_READ = '시간표를 찾지 못했어요';
export const MADE = '시간표를 만들었어요';
const TOO_MANY = '시간표는 10개까지 저장할 수 있어요';
// Anything but the reading failed, such as the album's permission or the phone's storage, or another change of the
// versions is on its way.
export const NOT_SAVED = '저장하지 못했어요. 다시 시도해 주세요';
// The notice before the first send (P15-52).
// The picture goes through the main server to an outside model service (ADR 0015), so the words say so.
export const SEND_TITLE = '시간표 사진을 AI로 읽어요';
export const SEND_BODY =
  '더 정확하게 읽도록 사진을 서버를 거쳐 외부 AI 서비스에 보내요. 우리 서버에는 저장하지 않아요.';
export const SEND = '보내기';
// The main server gave no reading: no answer in time, a refusal, or a build without it.
export const CANNOT_READ = '지금은 시간표를 읽을 수 없어요. 잠시 후 다시 시도하거나 직접 입력해 주세요';
// The User's readings of the day are used up (429).
export const DAILY_USED = '오늘은 사진으로 더 읽을 수 없어요. 내일 다시 시도하거나 직접 입력해 주세요';
// The picture cannot be taken: the model cannot read it (422), or it is too large for the route (400, 413), as an
// album's camera photo can be.
export const UNREADABLE = '이 사진은 읽을 수 없어요. 다른 사진으로 시도하거나 직접 입력해 주세요';

export interface ImportFromImage {
  // The import is on its way; further presses are ignored.
  reading: boolean;
  start: () => void;
  // The notice before the first send shows: `answer(true)` sends, `answer(false)` ends the import with nothing read.
  asking: boolean;
  answer: (send: boolean) => void;
}

async function versionNames(versions: TimetableVersions): Promise<string[]> {
  return (versions.view ?? (await readVersions())).versions.map(({ name }) => name);
}

// The picker copies the picked image into the app's cache on Android: that copy is not kept.
function forgetImage(uri: string): void {
  try {
    if (uri.startsWith(Paths.cache.uri)) {
      new File(uri).delete();
    }
  } catch {
    // Already gone, or not the app's to delete.
  }
}

// `18개 중 15개만 넣었어요` when the cut to 15 applied; what was left out for other reasons follows.
function madeWords({ cut, found }: ImportPlan, leftOut: number): string {
  const words = cut ? `${found}개 중 ${MOST_IMPORTED}개만 넣었어요` : MADE;
  return leftOut > 0 ? `${words} · ${leftOut}개는 넣지 못했어요` : words;
}

interface Steps {
  versions: TimetableVersions;
  places: () => Promise<Place[]>;
  show: (message: string, options?: NoticeOptions) => void;
  // The image was picked: the sheet `시간표를 읽고 있어요` shows until the import is done.
  picked: () => void;
  // The import made its version: the classes it added are read, for the usage data's `from_last_import`.
  imported: () => void;
  // Whether the User agrees to send the picture: asked once, and remembered on a yes.
  agreesToSend: () => Promise<boolean>;
}

// Whether the User agrees to send the picture: once agreed, not asked again.
async function agreed(agreesToSend: () => Promise<boolean>): Promise<boolean> {
  if (await readingAgreed()) {
    return true;
  }
  const yes = await agreesToSend();
  if (yes) {
    await agreeToReading();
  }
  return yes;
}

// Why the main server gave no reading, in the User's words.
function failureWords(error: unknown): string {
  if (error instanceof ApiError && error.status === 429) {
    return DAILY_USED;
  }
  if (error instanceof ApiError && [400, 413, 422].includes(error.status)) {
    return UNREADABLE;
  }
  return CANNOT_READ;
}

type Outcome = { kind: 'read'; reading: Reading } | { kind: 'failed'; words: string; error?: unknown };
type Timed = Outcome & Pick<ReadingTiming, 'usedGrid' | 'server'>;

// The picked picture read by the main server, which finds the class blocks on it (P06 ticket 213).
async function readPicked(
  asset: { uri: string; base64?: string | null },
  places: () => Promise<Place[]>,
): Promise<Timed> {
  forgetImage(asset.uri);
  if (asset.base64 === undefined || asset.base64 === null) {
    return { kind: 'failed', words: CANNOT_READ, usedGrid: null, server: null };
  }
  try {
    const answer = await apiClient.readTimetableImage(asset.base64);
    const usedGrid = answer.kind === 'read' ? answer.usedGrid === true : null;
    const reading = readingFromServer(answer, await places());
    return { kind: 'read', reading, usedGrid, server: answer.times ?? null };
  } catch (error) {
    return { kind: 'failed', words: failureWords(error), error, usedGrid: null, server: null };
  }
}

// The result shown: what was made from the reading, or why nothing was; how it ended, for the timing log.
// The usage data's import (P08 ticket 18) is told each end: `sent`, and `imported` once its version is made.
async function shownOutcome(
  outcome: Outcome,
  { versions, show, imported }: Pick<Steps, 'versions' | 'show' | 'imported'>,
  sent: ImportSent,
): Promise<ReadingTiming['ended']> {
  if (outcome.kind === 'failed') {
    sent.failed(outcome.error);
    show(outcome.words, { icon: 'failure' });
    return 'failed';
  }
  const plan = importPlan(outcome.reading, await versionNames(versions));
  if (plan === null) {
    sent.read(outcome.reading, null, null);
    show(NOTHING_READ, { icon: 'failure' });
    return 'no class';
  }
  const made = await versions.make(plan.name, plan.classes);
  sent.read(outcome.reading, plan, made);
  // Null: the versions' own toast said why.
  if (made === null) {
    return 'not made';
  }
  imported();
  show(madeWords(plan, plan.leftOut + made.dropped.classes + made.dropped.times + made.refused));
  return 'made';
}

async function importImage(steps: Steps): Promise<void> {
  const { versions, places, show, picked, agreesToSend } = steps;
  if ((await versionNames(versions)).length >= MOST_VERSIONS) {
    show(TOO_MANY, { icon: 'failure' });
    return;
  }
  if (!(await agreed(agreesToSend))) {
    return;
  }
  const album = await launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: false,
    quality: 1,
    base64: true,
  });
  const asset = album.canceled ? undefined : album.assets[0];
  if (asset === undefined) {
    return;
  }
  picked();
  const pickedAt = Date.now();
  const sent = importSent(pickedAt);
  // The picture's request is made before `readPicked` first waits, so it is this import's request.
  const outcome = await sent.sending(() => readPicked(asset, places));
  const ended = await shownOutcome(outcome, steps, sent);
  printReading({ shownMs: Date.now() - pickedAt, ended, usedGrid: outcome.usedGrid, server: outcome.server });
}

// The notice before the first send: `agreesToSend` shows it and settles with the User's answer.
function useSendNotice(): { asking: boolean; answer: (send: boolean) => void; agreesToSend: () => Promise<boolean> } {
  const [asking, setAsking] = useState(false);
  const answered = useRef<((send: boolean) => void) | null>(null);
  const agreesToSend = useCallback(
    () =>
      new Promise<boolean>((resolve) => {
        answered.current = resolve;
        setAsking(true);
      }),
    [],
  );
  const answer = useCallback((send: boolean) => {
    setAsking(false);
    answered.current?.(send);
    answered.current = null;
  }, []);
  return { asking, answer, agreesToSend };
}

export function useImportFromImage(versions: TimetableVersions): ImportFromImage {
  const queryClient = useQueryClient();
  const show = useToast();
  const running = useRef(false);
  const [reading, setReading] = useState(false);
  const { asking, answer, agreesToSend } = useSendNotice();

  const start = useCallback(() => {
    if (running.current) {
      return;
    }
    if (versions.busy) {
      show(NOT_SAVED, { icon: 'failure' });
      return;
    }
    running.current = true;
    // The Places from `GET /places`, once per import; without them no room is linked to a building.
    const places = (): Promise<Place[]> => queryClient.query(placesQuery).catch((): Place[] => []);
    void importImage({
      versions,
      places,
      show,
      picked: () => {
        setReading(true);
      },
      imported: () => {
        void queryClient
          .query({ ...classesQuery, staleTime: 0 })
          .then((classes) => {
            keepImported(classes.map(({ id }) => id));
          })
          .catch(() => null);
      },
      agreesToSend,
    })
      .catch(() => {
        show(NOT_SAVED, { icon: 'failure' });
      })
      .finally(() => {
        running.current = false;
        setReading(false);
      });
  }, [versions, queryClient, show, agreesToSend]);

  return { reading, start, asking, answer };
}
