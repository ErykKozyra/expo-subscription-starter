// Purchases entry point: picks the adapter once, keeps the subscription in a store, and exposes
// hooks. Screens never import react-native-purchases directly.
import { Platform } from 'react-native';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { DEBUG_TOOLS, IS_E2E, env } from '@/config/env';
import { useAppState, type AppState } from '@/lib/storage/app-state';
import { persistStorage } from '@/lib/storage/mmkv';

import { mockAdapter } from './mock';
import { revenueCatAdapter, unconfiguredAdapter } from './revenuecat';
import { NO_SUBSCRIPTION, PurchasesFailure, type PurchasesAdapter, type PurchasesErrorKind, type Subscription } from './types';

export * from './types';

/** The key for the platform this build runs on: an iOS build with only the Android key is "not configured". */
function hasPlatformKey(): boolean {
  return Platform.OS === 'ios' ? Boolean(env.revenueCatIosKey) : Boolean(env.revenueCatAndroidKey);
}

export const purchases: PurchasesAdapter = IS_E2E ? mockAdapter : hasPlatformKey() ? revenueCatAdapter : unconfiguredAdapter;

type SubscriptionState = {
  status: 'loading' | 'ready' | 'error';
  error: PurchasesErrorKind | null;
  subscription: Subscription;
};

/** The last certain answer is saved: a customer whose plan may have been renewed keeps Pro without internet, until the store says otherwise. */
export const useSubscriptionStore = create<SubscriptionState>()(
  persist((): SubscriptionState => ({ status: 'loading', error: null, subscription: NO_SUBSCRIPTION }), {
    name: 'subscription',
    version: 1,
    storage: persistStorage,
    migrate: (persisted) => persisted as Pick<SubscriptionState, 'subscription'>,
    partialize: ({ subscription }) => ({ subscription }),
  }),
);

const TIMEOUT_MS = 10_000;

function withTimeout<T>(promise: Promise<T>): Promise<T> {
  return Promise.race([promise, new Promise<T>((_, reject) => setTimeout(() => reject(new PurchasesFailure('network', 'timeout')), TIMEOUT_MS))]);
}

/** Loads the subscription; never leaves the store in `loading` for longer than the timeout. */
export async function refreshSubscription(): Promise<void> {
  try {
    const subscription = await withTimeout(purchases.getSubscription());
    useSubscriptionStore.setState({ status: 'ready', error: null, subscription });
  } catch (error) {
    useSubscriptionStore.setState({ status: 'error', error: error instanceof PurchasesFailure ? error.kind : 'unknown' });
  }
}

let started = false;
export function startPurchases(): void {
  if (started) return;
  started = true;
  purchases.init();
  purchases.onChange((subscription) => useSubscriptionStore.setState({ status: 'ready', error: null, subscription }));
  void refreshSubscription();
}

/** Account sign-in or sign-out: RevenueCat logIn/logOut, then the gate is re-evaluated with the new customer info. */
export async function identifyPurchases(userId: string | null): Promise<void> {
  try {
    await purchases.identify(userId);
  } catch (error) {
    console.warn('[purchases] identify failed', error);
  }
  await refreshSubscription();
}

export function setSubscription(subscription: Subscription): void {
  useSubscriptionStore.setState({ status: 'ready', error: null, subscription });
}

const proOverride = (state: AppState) => (DEBUG_TOOLS ? state.proOverride : null);
const isActive = (subscription: Subscription, override: AppState['proOverride']) => (override === null ? subscription.active : override === 'on');

/** Entitlement status with the debug/E2E pro override applied. */
export function useSubscription() {
  const state = useSubscriptionStore();
  const override = useAppState(proOverride);
  return { ...state, active: isActive(state.subscription, override), configured: purchases.kind !== 'none', override };
}

/** The `active` of useSubscription(), outside React. */
export const isActiveNow = () => isActive(useSubscriptionStore.getState().subscription, proOverride(useAppState.getState()));
