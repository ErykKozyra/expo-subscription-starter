import { isValidEmail, signOut } from '..';

const mockSignOut = jest.fn(async () => ({ error: new Error('offline') }));
jest.mock('../supabase', () => ({ getSupabase: () => ({ auth: { signOut: mockSignOut } }) }));
jest.mock('@/lib/purchases', () => ({ identifyPurchases: jest.fn() }));

describe('isValidEmail', () => {
  it('accepts normal addresses, ignoring surrounding spaces', () => {
    expect(isValidEmail(' anna@example.com ')).toBe(true);
    expect(isValidEmail('a.b+c@sub.example.co')).toBe(true);
  });
  it('rejects obvious mistakes', () => {
    for (const bad of ['', 'anna', 'anna@', '@example.com', 'anna@example', 'an na@example.com']) expect(isValidEmail(bad)).toBe(false);
  });
});

it('signs out this device only, which also works offline', async () => {
  await signOut();
  expect(mockSignOut).toHaveBeenCalledWith({ scope: 'local' });
});
