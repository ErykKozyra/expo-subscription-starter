// Store-neutral purchase types. Screens and the access gate only see these; the RevenueCat and
// mock adapters map their own objects into them.
import type { app } from '@/config/app';

export type Placement = keyof typeof app.purchases.placements;
export type Period = 'week' | 'month' | 'year' | 'lifetime';

export type Plan = {
  id: string;
  productId: string;
  /** Subscription name as the store reports it (localized by the store). */
  title: string;
  period: Period;
  /** Full price, preformatted by the store for the user's storefront. Never built by hand. */
  priceString: string;
  pricePerMonthString: string | null;
  /** Free trial length in days, null when the plan has no free trial. */
  trialDays: number | null;
  /** The adapter's own package object. */
  ref: unknown;
};

export type Offer = { id: string; plans: Plan[]; ref: unknown };

export type Subscription = {
  active: boolean;
  trial: boolean;
  /** ms since epoch; null for lifetime or no entitlement. */
  expiresAt: number | null;
  willRenew: boolean;
  lifetime: boolean;
  productId: string | null;
};

export const NO_SUBSCRIPTION: Subscription = { active: false, trial: false, expiresAt: null, willRenew: false, lifetime: false, productId: null };

/** network: no connection and no cached data. notConfigured: no API key in this build. */
export type PurchasesErrorKind = 'network' | 'notConfigured' | 'unknown';

export class PurchasesFailure extends Error {
  constructor(
    readonly kind: PurchasesErrorKind,
    message?: string,
  ) {
    super(message ?? kind);
  }
}

/** pending: Ask to Buy or a bank check. The store listener unlocks the app once it is approved. */
export type PurchaseResult = 'purchased' | 'cancelled' | 'pending';

export interface PurchasesAdapter {
  readonly kind: 'revenuecat' | 'mock' | 'none';
  init(): void;
  /** Uses the SDK cache when offline; throws PurchasesFailure('network') only with no cache. */
  getSubscription(): Promise<Subscription>;
  onChange(listener: (subscription: Subscription) => void): () => void;
  /** null: no offering for the placement and no default offering. */
  getOffer(placement: Placement): Promise<Offer | null>;
  purchase(plan: Plan): Promise<PurchaseResult>;
  restore(): Promise<Subscription>;
  /** Customer Center (retention offers live only here). */
  manage(): Promise<void>;
  /** System subscription management, no retention offer in between. */
  cancel(): Promise<void>;
  redeemCode(): Promise<void>;
  /** Ties purchases to an account after sign-in (null: back to an anonymous user after sign-out). */
  identify(userId: string | null): Promise<void>;
  /** Subscriber attributes for integrations (TelemetryDeck). null removes one. */
  setAttributes(attributes: Record<string, string | null>): void;
}
