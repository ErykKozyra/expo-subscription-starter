import { Platform } from 'react-native';
import Purchases, { INTRO_ELIGIBILITY_STATUS, LOG_LEVEL, PURCHASES_ERROR_CODE, type CustomerInfo, type IntroEligibility, type PurchasesOffering, type PurchasesPackage } from 'react-native-purchases';
import RevenueCatUI from 'react-native-purchases-ui';

import { app, features } from '@/config/app';
import { env } from '@/config/env';

import { periodFromIso, trialDaysFromIntro } from './model';
import { NO_SUBSCRIPTION, PurchasesFailure, type Offer, type Plan, type PurchasesAdapter, type Subscription } from './types';

function toSubscription(info: CustomerInfo): Subscription {
  const entitlement = info.entitlements.active[app.purchases.entitlementId];
  if (!entitlement) return NO_SUBSCRIPTION;
  return {
    active: true,
    trial: entitlement.periodType === 'TRIAL',
    expiresAt: entitlement.expirationDateMillis,
    willRenew: entitlement.willRenew,
    lifetime: entitlement.expirationDate === null,
    productId: entitlement.productIdentifier,
  };
}

/**
 * RevenueCat hands out its last answer first. When that is older than three days, it compares the end of a subscription
 * with today, so one that was renewed in the meantime looks finished. Such an answer counts for nothing: only a new one
 * can tell.
 */
const mayBeRenewed = ({ entitlements, requestDate }: CustomerInfo) =>
  Object.values(entitlements.all).some(({ isActive, expirationDate }) => !isActive && expirationDate !== null && Date.parse(expirationDate) > Date.parse(requestDate));

function toPlan(pkg: PurchasesPackage): Plan | null {
  const product = pkg.product;
  const period = periodFromIso(product.subscriptionPeriod);
  if (!period) {
    console.warn(`[purchases] package ${pkg.identifier} has an unsupported period ${product.subscriptionPeriod} and is hidden.`);
    return null;
  }
  return {
    id: pkg.identifier,
    productId: product.identifier,
    title: product.title,
    period,
    priceString: product.priceString,
    pricePerMonthString: period === 'year' || period === 'week' ? product.pricePerMonthString : null,
    trialDays: trialDaysFromIntro(product.introPrice),
    ref: pkg,
  };
}

function toOffer(offering: PurchasesOffering): Offer {
  return { id: offering.identifier, plans: offering.availablePackages.map(toPlan).filter((p): p is Plan => p !== null && (features.lifetimePurchase || p.period !== 'lifetime')), ref: offering };
}

const ELIGIBILITY_TIMEOUT_MS = 2_000;

/**
 * Keeps the trial only on products this user can still try. No answer (unknown, failed or slow) shows the plain price,
 * as RevenueCat advises: never promise a trial the store will not give.
 */
async function withoutUsedTrials(plans: Plan[]): Promise<Plan[]> {
  const ids = plans.filter((p) => p.trialDays !== null).map((p) => p.productId);
  // Google Play returns only the offers a user is eligible for, and this check always answers "unknown" there.
  if (Platform.OS !== 'ios' || ids.length === 0) return plans;
  const eligibility = await Promise.race([
    Purchases.checkTrialOrIntroductoryPriceEligibility(ids),
    new Promise<Record<string, IntroEligibility>>((resolve) => setTimeout(() => resolve({}), ELIGIBILITY_TIMEOUT_MS)),
  ]).catch((): Record<string, IntroEligibility> => ({}));
  return plans.map((p) => (eligibility[p.productId]?.status === INTRO_ELIGIBILITY_STATUS.INTRO_ELIGIBILITY_STATUS_ELIGIBLE ? p : { ...p, trialDays: null }));
}

function failure(error: unknown): PurchasesFailure {
  const code = (error as { code?: string } | null)?.code;
  if (code === PURCHASES_ERROR_CODE.NETWORK_ERROR || code === PURCHASES_ERROR_CODE.OFFLINE_CONNECTION_ERROR) return new PurchasesFailure('network');
  if (code === PURCHASES_ERROR_CODE.CONFIGURATION_ERROR) return new PurchasesFailure('notConfigured');
  return new PurchasesFailure('unknown', error instanceof Error ? error.message : String(error));
}

async function call<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    throw failure(error);
  }
}

export const revenueCatAdapter: PurchasesAdapter = {
  kind: 'revenuecat',
  init() {
    const apiKey = Platform.OS === 'ios' ? env.revenueCatIosKey : env.revenueCatAndroidKey;
    if (__DEV__) void Purchases.setLogLevel(LOG_LEVEL.INFO);
    Purchases.configure({ apiKey });
  },
  getSubscription: () =>
    call(async () => {
      const info = await Purchases.getCustomerInfo();
      if (!mayBeRenewed(info)) return toSubscription(info);
      await Purchases.invalidateCustomerInfoCache();
      // Asks the server now. Without internet this fails, which is right: then nobody knows.
      return toSubscription(await Purchases.getCustomerInfo());
    }),
  async identify(userId) {
    if (userId) await call(() => Purchases.logIn(userId));
    else if (!(await Purchases.isAnonymous())) await call(() => Purchases.logOut()); // logOut throws for an anonymous user
  },
  setAttributes: (attributes) => void Purchases.setAttributes(attributes).catch((error: unknown) => console.warn('[purchases] setAttributes failed', error)),
  onChange(listener) {
    const handler = (info: CustomerInfo) => {
      if (!mayBeRenewed(info)) listener(toSubscription(info));
    };
    Purchases.addCustomerInfoUpdateListener(handler);
    return () => Purchases.removeCustomerInfoUpdateListener(handler);
  },
  getOffer: (placement) =>
    call(async () => {
      const offering = (await Purchases.getCurrentOfferingForPlacement(app.purchases.placements[placement])) ?? (await Purchases.getOfferings()).current;
      if (!offering) return null;
      const offer = toOffer(offering);
      return { ...offer, plans: await withoutUsedTrials(offer.plans) };
    }),
  async purchase(plan) {
    try {
      await Purchases.purchasePackage(plan.ref as PurchasesPackage);
      return 'purchased';
    } catch (error) {
      const { code } = error as { code?: string };
      if (code === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR) return 'cancelled';
      if (code === PURCHASES_ERROR_CODE.PAYMENT_PENDING_ERROR) return 'pending';
      throw failure(error);
    }
  },
  restore: () => call(async () => toSubscription(await Purchases.restorePurchases())),
  manage: () => call(() => RevenueCatUI.presentCustomerCenter()),
  cancel: () => call(() => Purchases.showManageSubscriptions()),
  redeemCode: () => call(() => Purchases.presentCodeRedemptionSheet()),
};

/** Used when no API key is set: the app runs, purchase buttons are disabled. */
export const unconfiguredAdapter: PurchasesAdapter = {
  kind: 'none',
  init: () => console.warn('[purchases] No RevenueCat key for this platform. Purchases are disabled (see .env.example).'),
  getSubscription: async () => NO_SUBSCRIPTION,
  identify: async () => {},
  setAttributes: () => {},
  onChange: () => () => {},
  getOffer: async () => {
    throw new PurchasesFailure('notConfigured');
  },
  purchase: async () => {
    throw new PurchasesFailure('notConfigured');
  },
  restore: async () => {
    throw new PurchasesFailure('notConfigured');
  },
  manage: async () => {},
  cancel: async () => {},
  redeemCode: async () => {},
};
