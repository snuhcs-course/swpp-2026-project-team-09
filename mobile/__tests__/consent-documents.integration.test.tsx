/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { fireEvent, userEvent } from '@testing-library/react-native';
import { ScrollView } from 'react-native';
import { pass, screen, startApp } from './support/app';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { idTokenOf } from './support/id-token';
import { SIGN_IN } from './support/live';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { answerMainScreen, askMainServer, LOBBY, PHONE_NOW, TOKENS } from './support/server';
import { tickAll } from './support/consent';
import { askGoogle } from '@/auth/google';
import { dropHeldTokens } from '@/auth/tokens';
import { usageChosen } from '@/consent/kept-consent';
import { USAGE_ITEM } from '@/screens/consent-screen';
import { USAGE_PART } from '@/screens/legal-documents';
import { LEGAL_TEXTS } from '@/screens/legal-texts';
import { keep, readKept } from '@/storage/kept';

// The documents' version 2 against the fake main server (P08 ticket 18): an account that agreed to version 1 is asked
// again, the kept earlier consent among it, and the privacy policy's part on usage data names the beta test's kinds.

jest.mock('expo-location');
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));
jest.mock('@/auth/google', () => ({
  googleAvailable: jest.fn<boolean, []>(),
  askGoogle: jest.fn(),
  forgetGoogle: jest.fn(),
}));
jest.mock('expo-secure-store', () => jest.requireActual<typeof SecureStoreFake>('./support/secure-store'));
jest.mock('socket.io-client', () => jest.requireActual<typeof FakeSocketModule>('./support/fake-socket'));

const TITLE = '약관에 동의해 주세요';
const AGREE = '동의하고 시작';
// The account's consent to the documents before the beta test's kinds of usage data.
const OLD_VERSIONS = [
  { version: 1, usage: true },
  { version: 2, usage: true },
];
const NO_CONSENT = { version: null, usage: null };

type User = ReturnType<typeof userEvent.setup>;

let server: FakeServer;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: false });
  answerMainScreen(server);
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

// The sign-in screen's button, the main server answering with the account's consent, or without the field.
async function signInWith(consent: unknown): Promise<User> {
  const body = { ...TOKENS, onboarding: { completed: true }, ...(consent === undefined ? {} : { consent }) };
  server.on('POST /auth/google', { status: 200, body });
  jest.mocked(askGoogle).mockResolvedValue({
    kind: 'token',
    idToken: idTokenOf({ email: 'gildong@snu.ac.kr', hd: 'snu.ac.kr', name: '홍길동' }),
  });
  await startApp();
  await pass(1000);
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  await user.press(screen.getByRole('button', { name: SIGN_IN }));
  await pass(1000);
  return user;
}

// A start of the app with a kept Session.
async function startSignedIn(): Promise<User> {
  server = await askMainServer({ signedIn: true });
  answerMainScreen(server);
  await startApp();
  await pass(1000);
  await pass(1000);
  return userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
}

async function press(user: User, name: string): Promise<void> {
  await user.press(screen.getByRole('button', { name }));
  await pass(1000);
}

function consentSent(): unknown[] {
  return server.received('PUT /users/me/consent').map(({ body }) => body);
}

describe.each(OLD_VERSIONS)('an account that agreed to version $version', (OLD_VERSION) => {
  it('is asked, and the phone keeps its copy with usage data off', async () => {
    await signInWith(OLD_VERSION);

    expect(screen.getByRole('header', { name: TITLE })).toBeVisible();
    expect((await readKept()).consent).toEqual(OLD_VERSION);
    expect(usageChosen(OLD_VERSION)).toBe(false);
  });

  it('is asked when the copy holds that version, the kept earlier consent among it, before the Lobby', async () => {
    await keep({ signedIn: true, consented: true, consent: OLD_VERSION, onboardingCompleted: true });
    await startSignedIn();

    expect(screen.getByRole('header', { name: TITLE })).toBeVisible();
    expect(server.received('POST /lobby')).toHaveLength(0);
    expect(consentSent()).toEqual([]);
  });

  it('sends version 3 with the answer, after which the next start does not ask', async () => {
    await keep({ signedIn: true, consent: OLD_VERSION, onboardingCompleted: true });
    const user = await startSignedIn();
    server.on('PUT /users/me/consent', { status: 204 });
    server.on('POST /lobby', { status: 200, body: { ...LOBBY, consent: { version: 3, usage: true } } });

    await tickAll(user);
    await press(user, AGREE);

    expect(consentSent()).toEqual([{ version: 3, usage: true }]);
    expect((await readKept()).consent).toEqual({ version: 3, usage: true });
    await screen.unmount();
    dropHeldTokens();
    await startApp();
    await pass(1000);
    await pass(1000);
    expect(screen.queryByRole('header', { name: TITLE })).toBeNull();
    expect(screen.getByRole('tab', { name: '지도' })).toBeVisible();
  });
});

describe("the privacy policy's part on usage data", () => {
  it('has its heading and the paragraphs of version 2, after the part on error reports', async () => {
    await startApp('/legal/privacy');

    const headings = screen.getAllByRole('header').map((heading) => heading.props.children as unknown);
    const at = headings.indexOf('사용 기록');
    expect(headings.slice(at - 1, at + 1)).toEqual(['오류 보고', '사용 기록']);
    for (const words of [
      /^SNU Now를 어떻게 쓰는지 알고 고치기 위해, '사용 기록 보내기'를 켠 경우에만 사용 기록을 보내요\.$/u,
      /^사용 기록에는 앱을 연 때, 연 화면의 이름\(주소에서 id를 지운 것\).*실패 이유도 담겨요\.$/u,
      /^SNU Now 서버도 AI 어시스턴트의 답, 파티 만들기, 파티 참여, 친구 맺기를 마치면 그 사실을 같은 방식으로 보내요\.$/u,
      /^그 밖에 다음도 담겨요\. 파티 구성원 중 친구와 친구가 아닌 사람의 수, .*다른 사람이 누구인지는 담기지 않아요\.$/u,
      /^AI 어시스턴트 답의 종류\(일정, 파티, 행사 등\), 답이 오기까지 걸린 시간, .*혼자 하는 일정을 만든 것도 담겨요\.$/u,
      /^시간표를 이미지로 불러온 결과.*처음 설정의 각 단계.*위치 공유를 켜고 끈 것.*설문 카드와 버그 제보 버튼.*알림을 눌러 연 것.*새내기 가이드를 본 것도 담겨요\. 시간표의 사진, 수업 이름·강의실·시간, 위치는 담지 않아요\.$/u,
      /^SNU Now 서버도 위의 것 중 서버에서 일어나는 것\(파티 구성과 참여 신청, 친구 맺기, 위치 공유 설정 등\)을 같은 방식으로 보내요\.$/u,
      /^함께 담기는 것은 계정의 내부 id, 앱의 이름·버전·빌드 번호, 휴대폰의 제조사·기종·OS 버전·화면 크기, 그리고 앱을 한 번 쓰는 동안의 무작위 세션 번호예요\./u,
      /^이름, 이메일, 학번, 위치, 친구 목록, 다른 사람이 누구인지, 파티 제목, 장소, .* IP 주소도 남기지 않아요\.$/u,
      /^사용 기록은 PostHog, Inc\.가 받아 미국\(버지니아\)에 있는 서버에 보관해요\(개인정보의 국외 이전\)\..*보관 기간은 1년이고/u,
      /^사용 기록 보내기는 선택이에요\..*PostHog에 남고, 그 뒤에 지워져요\.$/u,
    ]) {
      expect(screen.getByText(words)).toBeVisible();
    }
  });
});

describe("the privacy policy's part on usage data, since version 3", () => {
  it('names the numbers that tie records together, and what the Assistant looked up', async () => {
    await startApp('/legal/privacy');

    for (const words of [
      /^AI 어시스턴트가 답을 만들려고 무엇을 찾아봤는지의 종류도 담겨요.*답의 내용\)는 담기지 않아요\./u,
      /^어느 AI 모델이 어느 제공사를 거쳐 답했는지도 담겨요\..*AI 모델이 답을 멈춘 이유.*질문과 답의 내용은 담기지 않아요\.$/u,
      /^AI 어시스턴트에게 보낸 내용과 받은 답의 크기도 담겨요\..*무슨 말을 썼는지는 알 수 없어요\.$/u,
      /^기능 하나를 쓰는 흐름마다 붙는 무작위 번호도 담겨요\..*두 사람의 기록을 서로 잇는 데에는 쓰지 않아요\.$/u,
      /^앱이 서버에 보낸 요청 하나하나에 서버가 붙이는 무작위 번호도 사용 기록에 담겨요\./u,
      /^계정을 만든 뒤 며칠이 지났는지도 담겨요\./u,
      /^사용 기록 보내기를 켠 동안에는 앱이 서버에 요청을 보낼 때 세션 번호와 흐름 번호를 함께 보내고/u,
      /^사용 기록 보내기를 꺼 두면 앱은 세션 번호를 보내지 않아요\. 흐름 번호는 .*서버 기록에 적지도 않아요\.$/u,
    ]) {
      expect(screen.getByText(words)).toBeVisible();
    }
    const usage = LEGAL_TEXTS.privacy.find(({ part }) => part === USAGE_PART);
    expect(usage?.paragraphs).toHaveLength(28);
  });

  // The review of pull request 1046, and the kinds of usage data that follow version 3 without a new version.
  it('names where an action began, a run that gave no answer, and the kinds of records that follow', async () => {
    await startApp('/legal/privacy');

    for (const words of [
      /^AI 어시스턴트가 답을 만들지 못하고 끝난 때에도 SNU Now 서버는 어떻게 끝났는지.*같은 방식으로 보내요\.$/u,
      /^기능을 어디에서 시작했는지도 담겨요\..*다른 탭으로 옮긴 것도 담겨요\.$/u,
      /^AI 어시스턴트의 답이 무엇에 대한 것이었는지도 정해진 낱말 하나로 담겨요.*수와 예·아니요로 담겨요\.$/u,
      /^일정과 파티를 만든 것, 완료한 것과 완료를 취소한 것, .*얼마나 지나서였는지도 담겨요\.$/u,
      /^행사에서는 상세 화면을 연 것, .*어느 친구인지와 어디인지는 담기지 않아요\.$/u,
      /^SNU Now 서버는 푸시 알림을 보낸 것도 같은 방식으로 보내요.*알림의 제목과 내용은 담기지 않아요\.$/u,
      /^앱 둘러보기를 시작한 것, .*짧은 둘러보기를 본 것도 담겨요\.$/u,
      /^앱이 켜지는 데 걸린 시간, 화면이 보이기까지 걸린 시간, 서버에 보낸 요청이 걸린 시간도 담겨요\.$/u,
      /^설문 카드와 버그 제보 버튼은 쓴 것뿐 아니라 .*화면의 이름\(주소에서 id를 지운 것\)도 담겨요\.$/u,
    ]) {
      expect(screen.getByText(words)).toBeVisible();
    }
  });
});

describe("the privacy policy's part on usage data, from the consent screen", () => {
  it("opens at the part from the usage row's link", async () => {
    const user = await signInWith(NO_CONSENT);
    const scrollTo = jest.spyOn(ScrollView.prototype, 'scrollTo');

    await user.press(screen.getByRole('link', { name: USAGE_ITEM.link }));
    await pass(500);
    expect(screen.getByRole('header', { name: '개인정보 처리방침' })).toBeVisible();
    await fireEvent(screen.getByTestId('legal-part-usage'), 'layout', {
      nativeEvent: { layout: { x: 0, y: 900, width: 390, height: 400 } },
    });
    expect(scrollTo).toHaveBeenLastCalledWith({ y: 900, animated: false });
    scrollTo.mockRestore();

    await press(user, '닫기');
    expect(screen.getByRole('header', { name: TITLE })).toBeVisible();
  });
});
