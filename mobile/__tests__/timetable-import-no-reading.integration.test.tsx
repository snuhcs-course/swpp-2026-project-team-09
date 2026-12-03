/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { launchImageLibraryAsync } from 'expo-image-picker';
import { pass, screen } from './support/app';
import { givePhone, ON_CAMPUS } from './support/main';
import { answered, startFresh } from './support/mocks';
import { OCR, openMe, read, tile, toast, twoClasses, untilToast } from './support/timetable-import';
import { ApiError } from '@/api/errors';
import { mockClient } from '@/api/mock/client';
import type { Place } from '@/api/types';
import type { OcrReading } from '@/features/timetable-ocr/native-ocr';
import type { Reading } from '@/features/timetable-ocr/server-reading';
import { readVersions } from '@/features/timetable/versions';
import { agreeToReading, readingAgreed } from '@/storage/reading-notice';

// `이미지로 불러오기`'s notice before the first send, and what the User is told when the main server gives no reading:
// the phone never reads the picture itself (P06 ticket 212). The setup is timetable-import.integration.test.tsx's.

jest.mock('expo-location');
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));
jest.mock('expo-image-picker', () => ({ launchImageLibraryAsync: jest.fn() }));

// The app's cache folder, and the files deleted from it.
const mockDeleted: string[] = [];
jest.mock('expo-file-system', () => ({
  Paths: { cache: { uri: 'file:///data/cache/' }, document: { uri: 'file:///data/files/' } },
  Directory: jest.fn(),
  File: jest.fn().mockImplementation((uri: string) => ({
    delete: (): void => {
      mockDeleted.push(uri);
    },
  })),
}));

let mockReading: () => Promise<OcrReading> = () => Promise.resolve({ kind: 'read', result: OCR });
jest.mock('@/features/timetable-ocr/native-ocr', () => ({
  readImageText: (): Promise<OcrReading> => mockReading(),
}));

// The main server's answer, as the app makes it a reading.
let mockRead: (places: readonly Place[]) => Reading = () => read(null, []);
jest.mock('@/features/timetable-ocr/server-reading', () => ({
  readingFromServer: (_answer: unknown, places: readonly Place[]): Reading => mockRead(places),
}));

const pick = jest.mocked(launchImageLibraryAsync);
let sent: jest.SpiedFunction<typeof mockClient.readTimetableImage>;

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
  givePhone({ permission: 'granted', position: ON_CAMPUS });
  await agreeToReading();
  mockReading = (): Promise<OcrReading> => Promise.resolve({ kind: 'read', result: OCR });
  mockRead = (): Reading => read(null, []);
  mockDeleted.length = 0;
  sent = jest.spyOn(mockClient, 'readTimetableImage').mockResolvedValue({ kind: 'none' });
  pick.mockReset();
  pick.mockResolvedValue({
    canceled: false,
    assets: [{ uri: 'file:///picked/timetable.png', width: 1320, height: 2868, base64: 'cGljdHVyZQ==' }],
  });
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

describe('the notice before the first send', () => {
  it('asks with 취소 and 보내기 only, says where the picture goes, and remembers a yes', async () => {
    await startFresh();
    const user = await openMe();

    await user.press(tile());
    await pass(500);
    expect(screen.getByText('시간표 사진을 AI로 읽어요')).toBeVisible();
    expect(screen.getByText(/서버를 거쳐 외부 AI 서비스에 보내요\. 우리 서버에는 저장하지 않아요/u)).toBeVisible();
    expect(screen.queryByRole('button', { name: '휴대폰에서 읽기' })).toBeNull();
    expect(screen.getByRole('button', { name: '취소' })).toBeVisible();
    await user.press(screen.getByRole('button', { name: '보내기' }));
    await untilToast();

    expect(sent).toHaveBeenCalledTimes(1);
    expect(await readingAgreed()).toBe(true);
  });

  it('ends the import with nothing read on 취소, and asks again next time', async () => {
    await startFresh();
    const user = await openMe();

    await user.press(tile());
    await pass(500);
    await user.press(screen.getByRole('button', { name: '취소' }));
    await pass(3000);

    expect(pick).not.toHaveBeenCalled();
    expect(sent).not.toHaveBeenCalled();
    expect(screen.queryByTestId('toast-layer')).toBeNull();
    expect((await answered(readVersions())).versions).toHaveLength(1);
    expect(await readingAgreed()).toBe(false);
  });
});

// Each way the main server gives no reading, and the words the User is told.
const NO_READING: [string, ApiError, string][] = [
  [
    'no answer in time',
    new ApiError(0, null, null, 'timeout'),
    '지금은 시간표를 읽을 수 없어요. 잠시 후 다시 시도하거나 직접 입력해 주세요',
  ],
  ['no answer at all', new ApiError(0), '지금은 시간표를 읽을 수 없어요. 잠시 후 다시 시도하거나 직접 입력해 주세요'],
  [
    'a refusal of the service (503)',
    new ApiError(503),
    '지금은 시간표를 읽을 수 없어요. 잠시 후 다시 시도하거나 직접 입력해 주세요',
  ],
  [
    'a server without the route (404)',
    new ApiError(404),
    '지금은 시간표를 읽을 수 없어요. 잠시 후 다시 시도하거나 직접 입력해 주세요',
  ],
  [
    'the daily limit (429)',
    new ApiError(429),
    '오늘은 사진으로 더 읽을 수 없어요. 내일 다시 시도하거나 직접 입력해 주세요',
  ],
  [
    'a picture the model cannot take (422)',
    new ApiError(422),
    '이 사진은 읽을 수 없어요. 다른 사진으로 시도하거나 직접 입력해 주세요',
  ],
  // PR 1001's review: a camera photo from the album can be larger than the route takes.
  [
    'a picture too large for the route (400)',
    new ApiError(400),
    '이 사진은 읽을 수 없어요. 다른 사진으로 시도하거나 직접 입력해 주세요',
  ],
  [
    'a picture over the body limit (413)',
    new ApiError(413),
    '이 사진은 읽을 수 없어요. 다른 사진으로 시도하거나 직접 입력해 주세요',
  ],
];

describe('the main server gives no reading', () => {
  // Each case says so in the app's words, with the way on, and the phone does not read the picture itself.
  it.each(NO_READING)('says so on %s, and makes no version', async (_case, error, words) => {
    sent.mockRejectedValue(error);
    mockRead = twoClasses;
    const user = await openMe();

    await user.press(tile());
    await untilToast();

    expect(toast()).toHaveTextContent(words);
    expect((await answered(readVersions())).versions).toHaveLength(1);
    expect(screen.queryByTestId('timetable-reading')).toBeNull();
  });
});
