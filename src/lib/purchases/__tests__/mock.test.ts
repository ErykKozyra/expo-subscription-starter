import { mockAdapter, mockPurchases } from '../mock';

jest.mock('react-native', () => ({ Alert: { alert: jest.fn() } }));

beforeEach(() => {
  mockPurchases.reset();
  mockPurchases.setOffline(false);
});

test('purchase of a trial plan grants a trial entitlement and notifies listeners', async () => {
  const listener = jest.fn();
  mockAdapter.onChange(listener);
  const offer = await mockAdapter.getOffer('onboarding');
  const yearly = offer!.plans.find((p) => p.period === 'year')!;
  expect(yearly.trialDays).toBe(7);
  expect(yearly.priceString).toContain('39.99');
  expect(await mockAdapter.purchase(yearly)).toBe('purchased');
  const sub = await mockAdapter.getSubscription();
  expect(sub).toMatchObject({ active: true, trial: true, willRenew: true, productId: 'mock_yearly' });
  expect(listener).toHaveBeenCalledWith(expect.objectContaining({ active: true }));
});

test('restore grants the entitlement', async () => {
  expect((await mockAdapter.restore()).active).toBe(true);
});

test('offline: no entitlement throws network, a cached entitlement still counts', async () => {
  mockPurchases.setOffline(true);
  await expect(mockAdapter.getSubscription()).rejects.toMatchObject({ kind: 'network' });
  await expect(mockAdapter.getOffer('onboarding')).rejects.toMatchObject({ kind: 'network' });
  mockPurchases.setOffline(false);
  await mockAdapter.restore();
  mockPurchases.setOffline(true);
  expect((await mockAdapter.getSubscription()).active).toBe(true);
});

test('cancel keeps access until expiry but stops renewal', async () => {
  await mockAdapter.restore();
  await mockAdapter.cancel();
  expect(await mockAdapter.getSubscription()).toMatchObject({ active: true, willRenew: false });
});
