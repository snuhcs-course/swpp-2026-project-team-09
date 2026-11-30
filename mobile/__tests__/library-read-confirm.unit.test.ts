/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { FakeLibrary, fakeTransport } from './support/kwanjeong/fake-library';
import {
  confirmedPress,
  createLibraryClient,
  isLibraryError,
  type LibraryClient,
  type LibraryFlag,
  type SeatBooking,
} from '@/library/client';
import { HiddenViewTransport } from '@/library/hidden-transport';
import { LIBRARY_MAIN_URL } from '@/library/site';

// P06-125: a call that meets "session ended" no longer logs the whole app out of the library at once. The client first
// confirms on a page loaded afresh, with the login's own check, and clears the flag only when that fails too. A read
// is sent again once the session is confirmed; a write never is.

const SEAT: SeatBooking = {
  kind: 'seat',
  roomNo: 172,
  sectorNo: 17202,
  useTime: 60,
  bookDate: '20261101',
  bookTime: '1700-1800',
  seatNo: 17202001,
};

interface StandInFlag extends LibraryFlag {
  loggedIn: boolean;
  clears: number;
}

function standInFlag(): StandInFlag {
  const flag: StandInFlag = {
    loggedIn: true,
    clears: 0,
    isLoggedIn: () => Promise.resolve(flag.loggedIn),
    clear: () => {
      flag.loggedIn = false;
      flag.clears += 1;
      return Promise.resolve();
    },
  };
  return flag;
}

let library: FakeLibrary;
let flag: StandInFlag;
let reloads: number;
let client: LibraryClient;

beforeEach(() => {
  library = new FakeLibrary();
  flag = standInFlag();
  reloads = 0;
  const transport = {
    ...fakeTransport(library),
    reloadPage: (): void => {
      reloads += 1;
    },
  };
  client = createLibraryClient(transport, flag);
});

async function failureKind(promise: Promise<unknown>): Promise<string> {
  try {
    await promise;
  } catch (error) {
    if (isLibraryError(error)) {
      return error.kind;
    }
    throw error;
  }
  throw new Error('The call did not fail');
}

describe('a read that meets "session ended"', () => {
  it('confirms the session on a page loaded afresh, reads again once, and keeps the flag', async () => {
    library.answerNextTo('getMyBookingList', 'sessionEnded');

    const bookings = await client.myBookings('20260901', '20261004');

    expect(bookings.length).toBeGreaterThan(0);
    expect(reloads).toBe(1);
    // The read, the login's check, the read again.
    expect(library.requestsTo('getMyBookingList')).toHaveLength(3);
    expect(flag.clears).toBe(0);
  });

  it('clears the flag and fails as sessionEnded when the check fails too', async () => {
    library.answerNextTo('getMyBookingList', 'sessionEnded', 'sessionEnded');

    expect(await failureKind(client.myBookings('20260901', '20261004'))).toBe('sessionEnded');
    expect(flag.clears).toBe(1);
    // Not read a third time.
    expect(library.requestsTo('getMyBookingList')).toHaveLength(2);
  });
});

describe('reads that meet "session ended" together', () => {
  it('run one check', async () => {
    library.answerNextTo('getSectorList', 'sessionEnded', 'sessionEnded');

    const [first, second] = await Promise.all([client.sectors(17), client.sectors(17)]);

    expect(first).toEqual(second);
    expect(reloads).toBe(1);
    expect(library.requestsTo('getMyBookingList')).toHaveLength(1);
    expect(library.requestsTo('getSectorList')).toHaveLength(4);
    expect(flag.clears).toBe(0);
  });

  it('clear the flag once on an ended session', async () => {
    library.answerNextTo('getSectorList', 'sessionEnded', 'sessionEnded');
    library.answerNextTo('getMyBookingList', 'sessionEnded');

    const kinds = await Promise.all([failureKind(client.sectors(17)), failureKind(client.sectors(17))]);

    expect(kinds).toEqual(['sessionEnded', 'sessionEnded']);
    expect(library.requestsTo('getMyBookingList')).toHaveLength(1);
    expect(flag.clears).toBe(1);
  });
});

// #906's review: only the site's own "session ended" ends it. A check with no answer (a timeout, a page that failed
// to load, a captive page whose certificate is not the site's) says nothing of the session.
describe('a check that gets no answer', () => {
  it('keeps the flag and fails the read as network', async () => {
    library.answerNextTo('getMyBookingList', 'sessionEnded', 'network');

    expect(await failureKind(client.myBookings('20260901', '20261004'))).toBe('network');
    expect(flag.clears).toBe(0);
    expect(library.requestsTo('getMyBookingList')).toHaveLength(2);
  });

  it('checks again for the next call that meets "session ended"', async () => {
    library.answerNextTo('getMyBookingList', 'sessionEnded', 'network', 'sessionEnded');

    expect(await failureKind(client.myBookings('20260901', '20261004'))).toBe('network');
    await expect(client.myBookings('20260901', '20261004')).resolves.not.toHaveLength(0);
    expect(reloads).toBe(2);
    expect(flag.clears).toBe(0);
  });
});

describe('a read after the check', () => {
  it('keeps the flag but gives network when the read meets it again after the check passed', async () => {
    library.answerNextTo('getSectorList', 'sessionEnded', 'sessionEnded');

    expect(await failureKind(client.sectors(17))).toBe('network');
    expect(flag.clears).toBe(0);
  });

  it('confirms nothing when the flag was cleared under the call', async () => {
    library.answerNextTo('getSectorList', 'sessionEnded');
    const call = client.sectors(17);
    flag.loggedIn = false;

    expect(await failureKind(call)).toBe('sessionEnded');
    expect(reloads).toBe(0);
    expect(flag.clears).toBe(0);
  });
});

describe('a write that meets "session ended"', () => {
  it('is never sent again, and gives network with the flag kept when the session works', async () => {
    library.answerNextTo('setRoomBooking', 'sessionEnded');

    expect(await failureKind(client.book(SEAT, confirmedPress()))).toBe('network');
    expect(library.writes()).toHaveLength(1);
    expect(library.requestsTo('getMyBookingList')).toHaveLength(1);
    expect(flag.clears).toBe(0);
  });

  it('is never sent again, and clears the flag when the session ended', async () => {
    library.answerNextTo('setCancelBooking', 'sessionEnded');
    library.answerNextTo('getMyBookingList', 'sessionEnded');

    expect(await failureKind(client.cancel(2000001, confirmedPress()))).toBe('sessionEnded');
    expect(library.writes()).toHaveLength(1);
    expect(flag.clears).toBe(1);
  });
});

// The hidden view's transport, whose page stays "ended" after it landed off the booking site, with a stand-in view.
describe('the hidden view after its page landed off the booking site', () => {
  const PAGE = LIBRARY_MAIN_URL;

  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('loads the page again, and the check and the read go through', async () => {
    const transport = new HiddenViewTransport();
    const injected: string[] = [];
    const loads: string[] = [];
    transport.attach({
      inject: (script) => {
        injected.push(script);
      },
      load: (url) => {
        loads.push(url);
      },
    });
    transport.loaded(PAGE);
    transport.loaded('https://nsso.snu.ac.kr/sso/login');
    const answer = (result: unknown): void => {
      const id = /"id":"([^"]+)"/u.exec(injected.at(-1) ?? '')?.[1] ?? '';
      transport.received(JSON.stringify({ id, ok: true, result }), PAGE);
    };
    const hidden = createLibraryClient(transport, flag);

    const read = hidden.myBookings('20261101', '20261101');
    await jest.advanceTimersByTimeAsync(0);
    expect(loads).toEqual([PAGE]);
    transport.loaded(PAGE);
    await jest.advanceTimersByTimeAsync(0);
    answer({ bookingList: null });
    await jest.advanceTimersByTimeAsync(0);
    answer({ bookingList: null });

    await expect(read).resolves.toEqual([]);
    expect(injected).toHaveLength(2);
    expect(flag.clears).toBe(0);
  });
});
