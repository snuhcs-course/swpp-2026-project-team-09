/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Release 26.11.29-12's app publish failed: `eas update` renders the web in Node, where there is no window. There the
// mock build's library module started logged in at load, the phone's storage threw, and the unhandled rejection ended
// the export (P06 ticket 69). Loading the module must leave no rejection unhandled, with or without a window.

const mockMarked = jest.fn<Promise<void>, []>();

jest.mock('@/api/servers', () => ({ asksMainServer: (): boolean => false }));
jest.mock('@/library/flag', () => ({ markLibraryLoggedIn: (): Promise<void> => mockMarked() }));

const NODE_ENV = process.env.NODE_ENV;
// Node's process, whose events the app's types do not name.
interface NodeEvents {
  on: (event: 'unhandledRejection', listener: (reason: unknown) => void) => void;
  off: (event: 'unhandledRejection', listener: (reason: unknown) => void) => void;
}

function isNodeEvents(value: unknown): value is NodeEvents {
  return typeof value === 'object' && value !== null && 'on' in value && 'off' in value;
}
const WINDOW = (globalThis as { window?: unknown }).window;

afterEach(() => {
  process.env.NODE_ENV = NODE_ENV;
  (globalThis as { window?: unknown }).window = WINDOW;
  mockMarked.mockReset();
});

// Loads `@/library/library` afresh as the mock build does (no main server, not under test), and gives the rejections
// that went unhandled while it settled.
async function loadMockBuild(): Promise<unknown[]> {
  const node: unknown = process;
  if (!isNodeEvents(node)) {
    throw new Error('Not Node');
  }
  const unhandled: unknown[] = [];
  const hear = (reason: unknown): void => {
    unhandled.push(reason);
  };
  node.on('unhandledRejection', hear);
  process.env.NODE_ENV = 'production';
  jest.isolateModules(() => {
    jest.requireActual('@/library/library');
  });
  await new Promise((settle) => {
    setTimeout(settle, 0);
  });
  node.off('unhandledRejection', hear);
  return unhandled;
}

describe('the mock build starting logged in', () => {
  it('touches no storage at load where there is no window, as when the web is rendered in Node', async () => {
    delete (globalThis as { window?: unknown }).window;
    mockMarked.mockRejectedValue(new ReferenceError('window is not defined'));

    const unhandled = await loadMockBuild();

    expect(mockMarked).not.toHaveBeenCalled();
    expect(unhandled).toEqual([]);
  });

  it('marks the library logged in on a phone, and a failure of the storage is not left unhandled', async () => {
    mockMarked.mockRejectedValue(new Error('storage failed'));

    const unhandled = await loadMockBuild();

    expect(mockMarked).toHaveBeenCalledTimes(1);
    expect(unhandled).toEqual([]);
  });
});
