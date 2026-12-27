// E2E and demo adapter: no store, no network. Purchase and restore grant the entitlement; the
// state survives restarts so E2E can test relaunch. Prices are formatted for the current locale
// the way a storefront would, from a fixed catalog (the only place prices exist in code).
import { Alert } from 'react-native';

import { app, features, resolvePerLanguage } from '@/config/app';
import { currentLanguage, i18n } from '@/lib/i18n';
import { formatNumber } from '@/lib/i18n/format';
import { storage } from '@/lib/storage/mmkv';

import { NO_SUBSCRIPTION, PurchasesFailure, type Offer, type Period, type Plan, type PurchasesAdapter, type Subscription } from './types';

const KEY = 'mock-purchases';
const OFFLINE_KEY = 'mock-purchases-offline';
const DAY = 86_400_000;

const catalog: { id: string; period: Period; price: number; trialDays: number | null }[] = [
  { id: 'mock_yearly', period: 'year', price: 39.99, trialDays: 7 },
  { id: 'mock_monthly', period: 'month', price: 6.99, trialDays: null },
  ...(features.lifetimePurchase ? [{ id: 'mock_lifetime', period: 'lifetime' as const, price: 79.99, trialDays: null }] : []),
];

const money = (value: number) => formatNumber(value, { style: 'currency', currency: 'USD' });

function plans(): Plan[] {
  return catalog.map((p) => ({
    id: p.id,
    productId: p.id,
    title: `${resolvePerLanguage(app.displayName, currentLanguage())} ${i18n.t('settings.subscription.pro')} ${i18n.t(`paywall.plan.${p.period}`)}`,
    period: p.period,
    priceString: money(p.price),
    pricePerMonthString: p.period === 'year' ? money(Math.floor((p.price / 12) * 100) / 100) : null,
    trialDays: p.trialDays,
    ref: p,
  }));
}

const listeners = new Set<(s: Subscription) => void>();

function read(): Subscription {
  const raw = storage.getString(KEY);
  const sub: Subscription = raw ? JSON.parse(raw) : NO_SUBSCRIPTION;
  return sub.active && sub.expiresAt !== null && sub.expiresAt < Date.now() ? NO_SUBSCRIPTION : sub;
}

function write(sub: Subscription) {
  storage.set(KEY, JSON.stringify(sub));
  listeners.forEach((l) => l(sub));
}

function online() {
  if (storage.getBoolean(OFFLINE_KEY)) throw new PurchasesFailure('network');
}

export const mockPurchases = {
  isOffline: () => storage.getBoolean(OFFLINE_KEY) ?? false,
  setOffline: (on: boolean) => storage.set(OFFLINE_KEY, on),
  reset: () => write(NO_SUBSCRIPTION),
};

export const mockAdapter: PurchasesAdapter = {
  kind: 'mock',
  init: () => {},
  async identify() {},
  setAttributes() {},
  async getSubscription() {
    const sub = read();
    // Like the SDK: a cached active entitlement still counts offline.
    if (!sub.active) online();
    return sub;
  },
  onChange(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  async getOffer(): Promise<Offer> {
    online();
    return { id: 'mock_default', plans: plans(), ref: null };
  },
  async purchase(plan) {
    online();
    const trial = plan.trialDays !== null;
    const days = trial ? plan.trialDays! : plan.period === 'week' ? 7 : plan.period === 'month' ? 30 : 365;
    const lifetime = plan.period === 'lifetime';
    write({ active: true, trial, expiresAt: lifetime ? null : Date.now() + days * DAY, willRenew: !lifetime, lifetime, productId: plan.productId });
    return 'purchased';
  },
  async restore() {
    online();
    // The mock store has one purchase on file for every user.
    const sub = read().active ? read() : { active: true, trial: false, expiresAt: Date.now() + 365 * DAY, willRenew: true, lifetime: false, productId: 'mock_yearly' };
    write(sub);
    return sub;
  },
  async manage() {
    Alert.alert(i18n.t('paywall.testMode'));
  },
  async cancel() {
    const sub = read();
    if (sub.active) write({ ...sub, willRenew: false });
  },
  async redeemCode() {
    Alert.alert(i18n.t('paywall.testMode'));
  },
};
