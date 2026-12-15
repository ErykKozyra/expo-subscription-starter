import { consentNeeded, resolveConsent } from '../consent';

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
