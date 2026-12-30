import { evaluateGate, type GateInput } from '../gate';

const base: GateInput = { consentNeeded: false, mode: 'hard', onboardingCompleted: true, paywallDismissed: false, child: false, active: false, status: 'ready' };
const gate = (patch: Partial<GateInput>) => evaluateGate({ ...base, ...patch });

describe('every mode', () => {
  test('onboarding comes first in every mode, even for subscribers', () => {
    for (const mode of ['hard', 'soft', 'feature', 'off'] as const) expect(gate({ mode, onboardingCompleted: false, active: true })).toBe('onboarding');
  });
  test('off and feature open home without a paywall', () => {
    for (const mode of ['off', 'feature'] as const) expect(gate({ mode, status: 'loading' })).toBe('home');
  });
  test('hard requires the entitlement', () => {
    expect(gate({ mode: 'hard' })).toBe('paywall');
    expect(gate({ mode: 'hard', paywallDismissed: true })).toBe('paywall');
    expect(gate({ mode: 'hard', active: true })).toBe('home');
  });
  test('soft shows the paywall once', () => {
    expect(gate({ mode: 'soft' })).toBe('paywall');
    expect(gate({ mode: 'soft', paywallDismissed: true })).toBe('home');
  });
  test('a child gets no paywall that opens by itself, except where nothing works without it', () => {
    expect(gate({ mode: 'soft', child: true })).toBe('home');
    expect(gate({ mode: 'soft', child: true, onboardingCompleted: false })).toBe('onboarding');
    expect(gate({ mode: 'hard', child: true })).toBe('paywall');
  });
});

test('the optIn consent choice comes before onboarding and the paywall', () => {
  expect(gate({ consentNeeded: true, onboardingCompleted: false })).toBe('consent');
  expect(gate({ consentNeeded: true, active: true })).toBe('consent');
});

describe('offline', () => {
  test('a cached active entitlement opens home offline', () => expect(gate({ active: true, status: 'error' })).toBe('home'));
  test('no cache and no network shows the paywall screen (offline state), not a spinner', () => expect(gate({ status: 'error' })).toBe('paywall'));
  test('soft mode already dismissed stays usable offline', () => expect(gate({ mode: 'soft', paywallDismissed: true, status: 'error' })).toBe('home'));
  test('loading only while the customer info is pending', () => {
    expect(gate({ status: 'loading' })).toBe('loading');
    expect(gate({ status: 'loading', active: true })).toBe('home');
    expect(gate({ mode: 'off', status: 'loading' })).toBe('home');
  });
  test('losing access (sign-out, expiry) sends a hard-mode user back to the paywall', () => {
    expect(gate({ active: true })).toBe('home');
    expect(gate({ active: false })).toBe('paywall');
  });
});
