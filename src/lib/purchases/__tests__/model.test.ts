import { periodFromIso, trialDaysFromIntro, trialTimeline } from '../model';

test('periods from ISO 8601', () => {
  expect(periodFromIso('P1W')).toBe('week');
  expect(periodFromIso('P7D')).toBe('week');
  expect(periodFromIso('P1M')).toBe('month');
  expect(periodFromIso('P1Y')).toBe('year');
  expect(periodFromIso('P12M')).toBe('year');
  expect(periodFromIso(null)).toBe('lifetime');
  expect(periodFromIso('P3M')).toBeNull();
  expect(periodFromIso('garbage')).toBeNull();
});

test('only free intro offers count as trials', () => {
  expect(trialDaysFromIntro({ price: 0, periodUnit: 'DAY', periodNumberOfUnits: 7 })).toBe(7);
  expect(trialDaysFromIntro({ price: 0, periodUnit: 'WEEK', periodNumberOfUnits: 2 })).toBe(14);
  expect(trialDaysFromIntro({ price: 0.99, periodUnit: 'MONTH', periodNumberOfUnits: 1 })).toBeNull();
  expect(trialDaysFromIntro(null)).toBeNull();
});

test('trial timeline puts the reminder two days before billing', () => {
  const t = trialTimeline(7, 0);
  expect(t.reminderDay).toBe(5);
  expect(t.reminderAt).toBe(5 * 86_400_000);
  expect(t.billingDay).toBe(7);
  expect(t.billingAt).toBe(7 * 86_400_000);
  expect(trialTimeline(2, 0).reminderDay).toBe(1);
});
