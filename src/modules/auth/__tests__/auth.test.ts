import { isValidEmail } from '..';

jest.mock('../supabase', () => ({ getSupabase: () => null }));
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
