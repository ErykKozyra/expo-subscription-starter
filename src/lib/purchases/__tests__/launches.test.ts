// What a customer has at every start of the app: the modules start from scratch, what was saved on the phone stays.
import type * as PurchasesModule from '..';
import { PurchasesFailure, type Subscription } from '../types';

const mockSaved = new Map<string, unknown>();
jest.mock('react-native-mmkv', () => ({
  createMMKV: () => ({ getString: (key: string) => mockSaved.get(key), set: (key: string, value: unknown) => mockSaved.set(key, value) }),
}));
jest.mock('@/config/env', () => ({ env: { revenueCatIosKey: 'appl_test' }, IS_E2E: false, DEBUG_TOOLS: false }));
const mockGetSubscription = jest.fn();
jest.mock('../revenuecat', () => ({ revenueCatAdapter: { kind: 'revenuecat', init: jest.fn(), onChange: jest.fn(), getSubscription: () => mockGetSubscription() } }));

const PRO: Subscription = { active: true, trial: false, expiresAt: Date.now() - 86_400_000, willRenew: true, lifetime: false, productId: 'pro_monthly' };
const OVER: Subscription = { ...PRO, active: false };

/** Every `active` the screens see, from the first moment on. */
async function launch(answer: Subscription | PurchasesFailure): Promise<boolean[]> {
  if (answer instanceof Error) mockGetSubscription.mockRejectedValueOnce(answer);
  else mockGetSubscription.mockResolvedValueOnce(answer);
  let app!: typeof PurchasesModule;
  jest.isolateModules(() => {
    app = jest.requireActual('..');
  });
  const active = () => app.useSubscriptionStore.getState().subscription.active;
  const seen = [active()];
  app.useSubscriptionStore.subscribe(() => seen.push(active()));
  await app.refreshSubscription();
  return seen;
}
const offline = new PurchasesFailure('network');

beforeEach(() => {
  jest.useFakeTimers();
  mockSaved.clear();
});
afterEach(() => jest.useRealTimers());

test('without internet Pro stays as it was the last time anybody knew, start after start', async () => {
  await launch(PRO);
  expect(await launch(offline)).toEqual([true, true]);
  expect(await launch(offline)).toEqual([true, true]);
  expect(await launch(PRO)).toEqual([true, true]);
});

test('Pro is over when the store says so, and stays over without internet', async () => {
  await launch(PRO);
  expect(await launch(OVER)).toEqual([true, false]);
  expect(await launch(offline)).toEqual([false, false]);
});

test('who never paid has no Pro without internet', async () => {
  expect(await launch(offline)).toEqual([false, false]);
});
