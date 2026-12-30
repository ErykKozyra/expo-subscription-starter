import { useAge } from '@/lib/age';
import { usePreferences } from '@/lib/storage/preferences';

import { afterConsent, consentNeeded, resolveConsent } from '../consent';

const unanswered = { analyticsEnabled: null, crashReportsEnabled: null, consentAnswered: false };

describe('resolveConsent', () => {
  it('optOut uses the config defaults until the user switches them off', () => {
    expect(resolveConsent(unanswered, 'optOut', false)).toEqual({ analytics: true, crashReports: true });
    expect(resolveConsent({ ...unanswered, analyticsEnabled: false }, 'optOut', false)).toEqual({ analytics: false, crashReports: true });
  });

  it('optIn keeps everything off until the user says yes', () => {
    expect(resolveConsent(unanswered, 'optIn', false)).toEqual({ analytics: false, crashReports: false });
    expect(resolveConsent({ analyticsEnabled: true, crashReportsEnabled: false, consentAnswered: true }, 'optIn', false)).toEqual({ analytics: true, crashReports: false });
  });

  it('E2E builds never send telemetry', () => {
    expect(resolveConsent({ analyticsEnabled: true, crashReportsEnabled: true, consentAnswered: true }, 'optOut', true)).toEqual({ analytics: false, crashReports: false });
  });
});

describe('feature flags', () => {
  it('a module that is off in features never starts', () => {
    expect(resolveConsent(unanswered, 'optOut', false, { analytics: false, crashReporting: true })).toEqual({ analytics: false, crashReports: true });
    expect(resolveConsent(unanswered, 'optOut', false, { analytics: true, crashReporting: false })).toEqual({ analytics: true, crashReports: false });
  });
});

describe('consentNeeded', () => {
  it('only in optIn mode before the user answered, and never in E2E', () => {
    expect(consentNeeded(unanswered, 'optIn', false)).toBe(true);
    expect(consentNeeded({ ...unanswered, consentAnswered: true }, 'optIn', false)).toBe(false);
    expect(consentNeeded(unanswered, 'optOut', false)).toBe(false);
    expect(consentNeeded(unanswered, 'optIn', true)).toBe(false);
  });
});

describe('a child', () => {
  const yes = { analyticsEnabled: true, crashReportsEnabled: true, consentAnswered: true };
  afterEach(() => useAge.setState({ group: 'unknown', quiet: false }));

  it('is never asked and sends nothing, also after an earlier yes', () => {
    useAge.setState({ group: 'child', quiet: true });
    expect(consentNeeded(unanswered, 'optIn', false)).toBe(false);
    for (const mode of ['optIn', 'optOut', 'none'] as const) expect(resolveConsent(yes, mode, false)).toEqual({ analytics: false, crashReports: false });
  });

  it('still gets purchases and restore, once, although nobody answers the question', () => {
    const start = jest.fn();
    afterConsent(start);
    expect(start).not.toHaveBeenCalled();
    useAge.setState({ group: 'teen', quiet: false });
    expect(start).not.toHaveBeenCalled();
    useAge.setState({ group: 'child', quiet: true });
    usePreferences.getState().set({ consentAnswered: true });
    expect(start).toHaveBeenCalledTimes(1);
  });
});
