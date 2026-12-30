import { storage } from '@/lib/storage/mmkv';

import type { Person } from '../tester';

const mockLaw = jest.fn(() => Promise.resolve(false));
jest.mock('expo-age-range', () => ({ isEligibleForAgeFeaturesAsync: () => mockLaw() }));
let mockTools = true;
jest.mock('@/config/env', () => ({
  ...jest.requireActual<object>('@/config/env'),
  get DEBUG_TOOLS() {
    return mockTools;
  },
}));

/** A start of the app: everything but the storage is forgotten. */
function start() {
  mockLaw.mockClear();
  let app!: typeof import('../tester') & Pick<typeof import('..'), 'useAge'>;
  jest.isolateModules(() => {
    jest.doMock('@/lib/storage/mmkv', () => ({ storage }));
    app = { ...jest.requireActual<typeof import('../tester')>('../tester'), useAge: jest.requireActual<typeof import('..')>('..').useAge };
  });
  app.startAge();
  return app;
}

beforeEach(() => {
  mockTools = true;
  storage.clearAll();
});

test.each<Person>(['child', 'teen', 'adult', 'law'])('%s stays after a restart, and the phone is not asked', (who) => {
  start().playAs(who);
  const { PEOPLE, useAge } = start();
  expect(useAge.getState()).toEqual(PEOPLE[who]);
  expect(mockLaw).not.toHaveBeenCalled();
});

test('a build without the tools asks the phone, whatever a tester chose before', async () => {
  start().playAs('child');
  mockTools = false;
  expect(start().person()).toBe('phone');
  await new Promise(process.nextTick);
  expect(mockLaw).toHaveBeenCalledTimes(1);
});
