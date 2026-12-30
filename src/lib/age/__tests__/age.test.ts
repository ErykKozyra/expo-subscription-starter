// Every case is one start of the app: the module forgets everything, only what was written down stays.
import type { AgeRangeRegulatoryFeature, AgeRangeResponse } from 'expo-age-range';

import { app } from '@/config/app';

type Rules = AgeRangeRegulatoryFeature[] | null;
type Range = Pick<AgeRangeResponse, 'lowerBound' | 'upperBound'>;

const mockLaw = jest.fn<Promise<boolean | null>, []>();
const mockRules = jest.fn<Promise<Rules>, []>();
const mockRange = jest.fn<Promise<Range>, [object]>();
const mockDisk = new Map<string, string>();
jest.mock('expo-age-range', () => ({
  isEligibleForAgeFeaturesAsync: () => mockLaw(),
  getRequiredRegulatoryFeaturesAsync: () => mockRules(),
  requestAgeRangeAsync: (gates: object) => mockRange(gates),
}));
jest.mock('@/lib/storage/mmkv', () => ({
  storage: { getString: (key: string) => mockDisk.get(key), set: (key: string, value: string) => mockDisk.set(key, value) },
}));

const CHILD_IN_TEXAS: Rules = ['declaredAgeRangeRequired', 'significantAppChangeRequiresParentalConsent'];
const ADULT_IN_TEXAS: Rules = ['declaredAgeRangeRequired', 'significantAppChangeRequiresAdultNotification'];
const ONLY_AGE: Rules = ['declaredAgeRangeRequired'];
const USUAL = { group: 'unknown', quiet: false };
const WAITING = { group: 'unknown', quiet: true };

const says =
  <T>(value: T) =>
  () =>
    Promise.resolve(value);
const range = (lowerBound: number | null, upperBound: number | null) => says({ lowerBound, upperBound });
const fails = (code: string) => () => Promise.reject(Object.assign(new Error(code), { code }));

function start(law: () => Promise<boolean | null>, rules: () => Promise<Rules>, answer: () => Promise<Range> = range(18, null)) {
  mockLaw.mockReset().mockImplementation(law);
  mockRules.mockReset().mockImplementation(rules);
  mockRange.mockReset().mockImplementation(answer);
  jest.resetModules();
  return jest.requireActual<typeof import('..')>('..');
}

beforeEach(() => mockDisk.clear());
afterEach(() => jest.useRealTimers());

test.each([false, null])('where no law asks (%s), the phone is asked once and nothing changes', async (law) => {
  const { ageSoon, checkAge, useAge } = start(says(law), says(null));
  expect(useAge.getState()).toEqual(WAITING);
  await checkAge(false);
  expect(useAge.getState()).toEqual(USUAL);
  await checkAge(true);
  expect(await ageSoon()).toEqual(USUAL);
  expect(mockLaw).toHaveBeenCalledTimes(1);
  expect(mockRange).not.toHaveBeenCalled();
});

test.each<[string, Rules, number | null, number | null, object]>([
  ['a child in Texas', CHILD_IN_TEXAS, null, 12, { group: 'child', quiet: true }],
  ['a teenager in Texas', CHILD_IN_TEXAS, 13, 15, { group: 'teen', quiet: true }],
  ['an adult in Texas who has to be told about changes', ADULT_IN_TEXAS, 18, null, { group: 'adult', quiet: true }],
  ['a child where only the age is asked for', ONLY_AGE, null, 12, { group: 'child', quiet: true }],
  ['a teenager there', ONLY_AGE, 16, 17, { group: 'teen', quiet: false }],
  ['an adult there', ONLY_AGE, 18, null, { group: 'adult', quiet: false }],
  ['a law that cuts the ranges in another place', ONLY_AGE, 12, 13, { group: 'child', quiet: true }],
  ['an answer without any number', ONLY_AGE, null, null, USUAL],
])('%s: known right at the start, never written down', async (_who, rules, lower, upper, age) => {
  const { checkAge, useAge } = start(says(true), says(rules), range(lower, upper));
  await checkAge(false);
  expect(mockRange).toHaveBeenCalledWith({ threshold1: 13, threshold2: 18 });
  expect(useAge.getState()).toEqual(age);
  expect(mockDisk.size).toBe(0);
});

test('where iOS may open a window, it waits for the end of the tutorial', async () => {
  const { ageSoon, checkAge, useAge } = start(says(true), says([]), range(13, 17));
  await checkAge(false);
  expect(await ageSoon()).toEqual(USUAL);
  expect(mockRange).not.toHaveBeenCalled();
  await checkAge(true);
  await checkAge(true);
  expect(mockRange).toHaveBeenCalledTimes(1);
  expect(useAge.getState()).toEqual({ group: 'teen', quiet: false });
});

test.each([says(null), fails('ERR_AGE_RANGE_NOT_AVAILABLE')])(
  'a law whose rules the phone cannot name: nothing new is on sale',
  async (rules) => {
    const { checkAge, useAge } = start(says(true), rules);
    await checkAge(true);
    expect(useAge.getState()).toEqual({ group: 'adult', quiet: true });
  },
);

test('who does not want to share it is asked again only by the next version', async () => {
  const refuses = fails('ERR_AGE_RANGE_USER_DECLINED');
  const first = start(says(true), says([]), refuses);
  await first.checkAge(true);
  await first.checkAge(true);
  expect(mockRange).toHaveBeenCalledTimes(1);
  expect(first.useAge.getState()).toEqual(USUAL);

  await start(says(true), says([]), refuses).checkAge(true);
  expect(mockRange).not.toHaveBeenCalled();
  expect([...mockDisk.values()]).toEqual([app.marketingVersion]);

  for (const key of mockDisk.keys()) mockDisk.set(key, '0.0.1');
  await start(says(true), says([]), refuses).checkAge(true);
  expect(mockRange).toHaveBeenCalledTimes(1);
});

test('after an error everything is as usual, and the next call asks again', async () => {
  const noLaw = start(fails('ERR_AGE_RANGE_NOT_AVAILABLE'), says(CHILD_IN_TEXAS), range(null, 12));
  await noLaw.checkAge(false);
  expect(noLaw.useAge.getState()).toEqual(USUAL);

  const { checkAge, useAge } = start(says(true), says(ONLY_AGE), range(null, 12));
  mockRange.mockImplementationOnce(fails('ERR_AGE_RANGE_NOT_AVAILABLE'));
  await checkAge(false);
  expect(useAge.getState()).toEqual(USUAL);
  await checkAge(true);
  expect(useAge.getState().group).toBe('child');
});

test('a phone that says nothing holds nobody up, and a late answer still counts', async () => {
  jest.useFakeTimers();
  let tell = (_law: boolean) => {};
  const { ageSoon, checkAge, useAge } = start(() => new Promise((resolve) => (tell = resolve)), says(ONLY_AGE), range(null, 12));
  void checkAge(false);
  await jest.advanceTimersByTimeAsync(2_900);
  expect(useAge.getState()).toEqual(WAITING);
  await jest.advanceTimersByTimeAsync(100);
  expect(useAge.getState()).toEqual(USUAL);
  const soon = ageSoon();
  await jest.advanceTimersByTimeAsync(3_000);
  expect(await soon).toEqual(USUAL);
  tell(true);
  await jest.advanceTimersByTimeAsync(0);
  expect(useAge.getState().group).toBe('child');
});

test('a window on the screen is waited for as long as it is open, and nothing new comes over it', async () => {
  jest.useFakeTimers();
  let close = (_range: Range) => {};
  const { ageSoon, checkAge, useAge } = start(says(true), says([]), () => new Promise((resolve) => (close = resolve)));
  await checkAge(false);
  expect(useAge.getState()).toEqual(USUAL);
  void checkAge(true);
  const done = jest.fn();
  void ageSoon().then(done);
  await jest.advanceTimersByTimeAsync(60_000);
  expect(done).not.toHaveBeenCalled();
  expect(useAge.getState()).toEqual(WAITING);
  close({ lowerBound: 13, upperBound: 17 });
  await jest.advanceTimersByTimeAsync(0);
  expect(done).toHaveBeenCalledWith({ group: 'teen', quiet: false });
});

test('a tester plays as somebody else until the phone may decide again', async () => {
  const { checkAge, pretend, useAge } = start(says(true), says(ONLY_AGE));
  pretend({ group: 'child', quiet: true });
  await checkAge(true);
  expect(useAge.getState()).toEqual({ group: 'child', quiet: true });
  expect(mockLaw).not.toHaveBeenCalled();
  pretend(null);
  expect(useAge.getState()).toEqual(USUAL);
  await checkAge(true);
  expect(useAge.getState()).toEqual({ group: 'adult', quiet: false });
});
