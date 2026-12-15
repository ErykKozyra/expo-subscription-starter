// Pure helpers shared by the adapters and the paywalls. No SDK imports, unit-tested.
import type { Period } from './types';

/** ISO 8601 subscription period ("P1M", "P1Y", "P7D") to a plan period. null is a one-time purchase. */
export function periodFromIso(iso: string | null): Period | null {
  if (iso === null) return 'lifetime';
  const match = /^P(\d+)([DWMY])$/.exec(iso);
  if (!match) return null;
  const n = Number(match[1]);
  const unit = match[2];
  if ((unit === 'W' && n === 1) || (unit === 'D' && n === 7)) return 'week';
  if (unit === 'M' && n === 1) return 'month';
  if ((unit === 'Y' && n === 1) || (unit === 'M' && n === 12)) return 'year';
  // shortcut: 3- and 6-month plans are not supported, add a period and its strings when a product needs one.
  return null;
}

const DAYS_PER_UNIT: Record<string, number> = { DAY: 1, WEEK: 7, MONTH: 30, YEAR: 365 };

/** Free trial length in days from a store intro offer, null when the intro offer is not free. */
export function trialDaysFromIntro(intro: { price: number; periodUnit: string; periodNumberOfUnits: number } | null): number | null {
  if (!intro || intro.price !== 0) return null;
  const perUnit = DAYS_PER_UNIT[intro.periodUnit.toUpperCase()];
  return perUnit ? perUnit * intro.periodNumberOfUnits : null;
}

/** Trial timeline: full access today, reminder two days before the end (day 1 at the earliest), billing on the last day. */
export function trialTimeline(trialDays: number, start: number = Date.now()) {
  const day = 86_400_000;
  const reminderDay = Math.max(1, trialDays - 2);
  return {
    reminderDay,
    // Matches the trial reminder notification: 2 days before billing.
    reminderAt: start + reminderDay * day,
    billingDay: trialDays,
    billingAt: start + trialDays * day,
  };
}
