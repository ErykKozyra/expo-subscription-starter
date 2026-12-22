import { features } from '@/config/app';
import { NO_SUBSCRIPTION, setSubscription } from '@/lib/purchases';
import { useAppState } from '@/lib/storage/app-state';

import { isProNow } from '../pro';

jest.mock('expo-router', () => ({ router: {} }));
jest.mock('react-native-purchases', () => ({}));
jest.mock('react-native-purchases-ui', () => ({}));

const override = (proOverride: 'on' | 'off' | null) => useAppState.getState().set({ proOverride });

test('Pro follows the entitlement, the debug override wins over it, and mode off unlocks everything', () => {
  setSubscription(NO_SUBSCRIPTION);
  expect(isProNow()).toBe(false);
  override('on');
  expect(isProNow()).toBe(true);

  setSubscription({ ...NO_SUBSCRIPTION, active: true });
  override('off');
  expect(isProNow()).toBe(false);
  override(null);
  expect(isProNow()).toBe(true);

  setSubscription(NO_SUBSCRIPTION);
  jest.replaceProperty(features, 'paywallMode', 'off');
  expect(isProNow()).toBe(true);
});
