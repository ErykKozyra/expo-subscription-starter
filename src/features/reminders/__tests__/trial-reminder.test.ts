import { NO_SUBSCRIPTION } from '@/lib/purchases/types';

import { trialReminderAt } from '../trial-reminder';

jest.mock('@/lib/notifications', () => ({}));
jest.mock('@/lib/purchases', () => ({ useSubscriptionStore: { getState: jest.fn() } }));

const DAY = 24 * 60 * 60 * 1000;
const now = Date.UTC(2026, 10, 28);

describe('trialReminderAt', () => {
  it('fires 2 days before a trial ends', () => {
    expect(trialReminderAt({ ...NO_SUBSCRIPTION, active: true, trial: true, willRenew: true, expiresAt: now + 7 * DAY }, now)).toBe(now + 5 * DAY);
  });

  it('is null after conversion, without an entitlement, or when the reminder time has passed', () => {
    expect(trialReminderAt({ ...NO_SUBSCRIPTION, active: true, trial: false, expiresAt: now + 30 * DAY }, now)).toBeNull();
    expect(trialReminderAt({ ...NO_SUBSCRIPTION, trial: true, expiresAt: now + 7 * DAY }, now)).toBeNull();
    expect(trialReminderAt({ ...NO_SUBSCRIPTION, active: true, trial: true, willRenew: true, expiresAt: now + DAY }, now)).toBeNull();
    // already cancelled: the trial ends quietly
    expect(trialReminderAt({ ...NO_SUBSCRIPTION, active: true, trial: true, willRenew: false, expiresAt: now + 7 * DAY }, now)).toBeNull();
  });
});
