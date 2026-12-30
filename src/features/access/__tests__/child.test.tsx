// The first start of the app on a phone that says how old the user is, up to the point where the first screens differ.
import { act, renderHook, waitFor } from '@testing-library/react-native';

import { useAge } from '@/lib/age';
import { analytics } from '@/lib/analytics';
import { startAnalytics } from '@/lib/analytics/setup';
import { startCrashReporting } from '@/lib/errors/sentry';
import { purchases, startPurchases, useSubscriptionStore } from '@/lib/purchases';
import { maybeRequestReview } from '@/lib/review';
import { useAppState } from '@/lib/storage/app-state';
import { usePreferences } from '@/lib/storage/preferences';

import { afterConsent } from '../../privacy/consent';
import { askAge, useAccessGate, waitForAge } from '../use-access-gate';

const mockRange = jest.fn();
const mockSentry = jest.fn();
const mockReview = jest.fn();
const mockFetch = jest.fn(() => Promise.resolve({ ok: true }));
jest.mock('expo-age-range', () => ({
  isEligibleForAgeFeaturesAsync: () => Promise.resolve(true),
  getRequiredRegulatoryFeaturesAsync: () => Promise.resolve(['declaredAgeRangeRequired']),
  requestAgeRangeAsync: () => mockRange(),
}));
jest.mock('@sentry/react-native', () => ({ init: () => mockSentry(), setTag: jest.fn(), close: jest.fn(), breadcrumbsIntegration: jest.fn() }));
jest.mock('expo-store-review', () => ({ isAvailableAsync: () => Promise.resolve(true), requestReview: () => mockReview() }));
jest.mock('@/config/env', () => ({
  ...jest.requireActual<object>('@/config/env'),
  DEBUG_TOOLS: false,
  isConfigured: { revenueCat: true, sentry: true, telemetryDeck: true, supabase: false },
  env: { ...jest.requireActual<typeof import('@/config/env')>('@/config/env').env, revenueCatIosKey: 'appl_test', telemetryDeckAppId: 'id', telemetryDeckNamespace: 'space', sentryDsn: 'dsn' },
}));
jest.mock('@/lib/purchases/revenuecat', () => {
  const { mockAdapter } = jest.requireActual<typeof import('@/lib/purchases/mock')>('@/lib/purchases/mock');
  return { revenueCatAdapter: mockAdapter, unconfiguredAdapter: mockAdapter };
});

test('a child goes straight to the introduction and then home, sends nothing, and can still buy and restore', async () => {
  globalThis.fetch = mockFetch as never;
  mockRange.mockResolvedValue({ lowerBound: null, upperBound: 12 });
  // The phone of somebody who said yes to everything in an older version.
  usePreferences.getState().set({ analyticsEnabled: true, crashReportsEnabled: true, consentAnswered: false });
  afterConsent(startPurchases);
  const { result } = await renderHook(() => useAccessGate());
  expect(result.current).toBe('loading');
  await act(async () => {
    await waitForAge();
    startCrashReporting();
    startAnalytics();
    analytics.track('app_open');
  });
  expect(useAge.getState().group).toBe('child');
  expect(result.current).toBe('onboarding');

  await waitFor(() => expect(useSubscriptionStore.getState().status).toBe('ready'));
  await expect(purchases.restore()).resolves.toBeDefined();

  await act(async () => {
    await askAge();
    useAppState.getState().set({ onboardingCompleted: true, coreActionsCount: 1000 });
  });
  expect(result.current).toBe('home');
  await maybeRequestReview();
  expect(mockReview).not.toHaveBeenCalled();
  expect(mockSentry).not.toHaveBeenCalled();
  expect(analytics.enabled).toBe(false);
  expect(mockFetch).not.toHaveBeenCalled();
});
