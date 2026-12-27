import Purchases, { INTRO_ELIGIBILITY_STATUS, PURCHASES_ERROR_CODE } from 'react-native-purchases';

import { revenueCatAdapter } from '../revenuecat';
import type { Plan } from '../types';

jest.mock('react-native-purchases', () => ({
  __esModule: true,
  ...jest.requireActual('react-native-purchases/dist/errors'),
  ...jest.requireActual('react-native-purchases/dist/offerings'),
  default: {
    getCurrentOfferingForPlacement: jest.fn(),
    checkTrialOrIntroductoryPriceEligibility: jest.fn(),
    purchasePackage: jest.fn(),
    getCustomerInfo: jest.fn(),
    invalidateCustomerInfoCache: jest.fn(),
    addCustomerInfoUpdateListener: jest.fn(),
  },
}));
jest.mock('react-native-purchases-ui', () => ({}));

const sdk = jest.mocked(Purchases);
const { INTRO_ELIGIBILITY_STATUS_ELIGIBLE: ELIGIBLE, INTRO_ELIGIBILITY_STATUS_INELIGIBLE: INELIGIBLE } = INTRO_ELIGIBILITY_STATUS;

const pkg = (identifier: string, period: string, introPrice: object | null) => ({
  identifier,
  product: { identifier: `${identifier}_product`, title: identifier, subscriptionPeriod: period, priceString: '$1', pricePerMonthString: '$1', introPrice },
});
const week = { price: 0, periodUnit: 'WEEK', periodNumberOfUnits: 1 };

const trialDays = async () => (await revenueCatAdapter.getOffer('onboarding'))!.plans.map((p) => p.trialDays);

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  sdk.getCurrentOfferingForPlacement.mockResolvedValue({
    identifier: 'default',
    availablePackages: [pkg('year', 'P1Y', week), pkg('month', 'P1M', null), pkg('week', 'P1W', week)],
  } as never);
});
afterEach(() => jest.useRealTimers());

describe('free trials', () => {
  test('stay only on the products the user can still try, with one check for the offer', async () => {
    sdk.checkTrialOrIntroductoryPriceEligibility.mockResolvedValue({
      year_product: { status: ELIGIBLE, description: '' },
      week_product: { status: INELIGIBLE, description: '' },
    });
    expect(await trialDays()).toEqual([7, null, null]);
    expect(sdk.checkTrialOrIntroductoryPriceEligibility).toHaveBeenCalledTimes(1);
    expect(sdk.checkTrialOrIntroductoryPriceEligibility).toHaveBeenCalledWith(['year_product', 'week_product']);
  });

  test('a failed check shows the plain prices', async () => {
    sdk.checkTrialOrIntroductoryPriceEligibility.mockRejectedValue(new Error('no answer'));
    expect(await trialDays()).toEqual([null, null, null]);
  });

  test('a check that never answers does not hold the paywall', async () => {
    sdk.checkTrialOrIntroductoryPriceEligibility.mockReturnValue(new Promise(() => {}));
    const days = trialDays();
    await jest.advanceTimersByTimeAsync(2_000);
    expect(await days).toEqual([null, null, null]);
  });
});

describe('after some days without the app', () => {
  const at = (day: number) => new Date(Date.now() + day * 86_400_000).toISOString();
  /** Asked on that day (0 is today), Pro running until `end`. After three days RevenueCat compares the end with today. */
  const answer = (asked: number, end: number) => {
    const isActive = end > (asked < -3 ? 0 : asked);
    const pro = { isActive, expirationDate: at(end) };
    return { entitlements: { all: { pro }, active: isActive ? { pro } : {} }, requestDate: at(asked) } as never;
  };

  test.each([
    ['was renewed since', 6, true],
    ['was not', -1, false],
  ])('Pro that ran when asked and is over today: the server knows that it %s', async (_, end, active) => {
    sdk.getCustomerInfo.mockResolvedValueOnce(answer(-4, -1)).mockResolvedValueOnce(answer(0, end));
    expect((await revenueCatAdapter.getSubscription()).active).toBe(active);
    expect(sdk.invalidateCustomerInfoCache).toHaveBeenCalledTimes(1);
  });

  test('without internet nobody knows, and that is an error, not the end of Pro', async () => {
    sdk.getCustomerInfo
      .mockResolvedValueOnce(answer(-4, -1))
      .mockRejectedValueOnce(Object.assign(new Error('offline'), { code: PURCHASES_ERROR_CODE.OFFLINE_CONNECTION_ERROR }));
    await expect(revenueCatAdapter.getSubscription()).rejects.toMatchObject({ kind: 'network' });
  });

  test.each([
    ['runs for a year', -4, 361, true],
    ['was over already', -4, -5, false],
    ['ran two days ago', -2, -1, true],
  ])('an answer in which Pro %s is taken as it is', async (_, asked, end, active) => {
    sdk.getCustomerInfo.mockResolvedValueOnce(answer(asked, end));
    expect((await revenueCatAdapter.getSubscription()).active).toBe(active);
    expect(sdk.invalidateCustomerInfoCache).not.toHaveBeenCalled();
  });

  test('the listener does not hear of Pro that may be renewed', () => {
    const heard = jest.fn();
    revenueCatAdapter.onChange(heard);
    const [tell] = sdk.addCustomerInfoUpdateListener.mock.calls[0];
    tell(answer(-4, -1));
    expect(heard).not.toHaveBeenCalled();
    tell(answer(0, 6));
    expect(heard).toHaveBeenCalledTimes(1);
  });
});

describe('purchase', () => {
  const buy = (code: string) => {
    sdk.purchasePackage.mockRejectedValue(Object.assign(new Error('store'), { code }));
    return revenueCatAdapter.purchase({ ref: {} } as Plan);
  };

  test('waiting for approval and cancelling are results, not failures', async () => {
    expect(await buy(PURCHASES_ERROR_CODE.PAYMENT_PENDING_ERROR)).toBe('pending');
    expect(await buy(PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR)).toBe('cancelled');
  });

  test('other errors are failures with a kind', async () => {
    await expect(buy(PURCHASES_ERROR_CODE.NETWORK_ERROR)).rejects.toMatchObject({ kind: 'network' });
    await expect(buy(PURCHASES_ERROR_CODE.STORE_PROBLEM_ERROR)).rejects.toMatchObject({ kind: 'unknown' });
  });
});
