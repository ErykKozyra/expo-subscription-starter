import { shouldRequestReview } from '..';

jest.mock('expo-store-review', () => ({}));

const DAY = 24 * 60 * 60 * 1000;
const now = Date.UTC(2026, 10, 28);
const rules = { minCoreActions: 3, minDaysBetweenRequests: 14 };
const ready = { coreActionsCount: 3, lastReviewRequestAt: null, onboardingCompleted: true, firstSession: false };

describe('shouldRequestReview', () => {
  it('asks after enough core actions outside the first session', () => {
    expect(shouldRequestReview(ready, now, rules)).toBe(true);
  });

  it('never asks in the first session, before onboarding ends, or before N core actions', () => {
    expect(shouldRequestReview({ ...ready, firstSession: true }, now, rules)).toBe(false);
    expect(shouldRequestReview({ ...ready, onboardingCompleted: false }, now, rules)).toBe(false);
    expect(shouldRequestReview({ ...ready, coreActionsCount: 2 }, now, rules)).toBe(false);
  });

  it('waits at least 14 days between requests', () => {
    expect(shouldRequestReview({ ...ready, lastReviewRequestAt: now - 13 * DAY }, now, rules)).toBe(false);
    expect(shouldRequestReview({ ...ready, lastReviewRequestAt: now - 14 * DAY }, now, rules)).toBe(true);
  });
});
