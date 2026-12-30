// Which telemetry the user allows. optIn (default): off until the user says yes on the choice screen.
// optOut: on until switched off in settings. none: config defaults, no switches. E2E and a child: always off.
import { app, features } from '@/config/app';
import { IS_E2E } from '@/config/env';
import { useAge } from '@/lib/age';
import { usePreferences, type PreferencesState } from '@/lib/storage/preferences';

export type ConsentMode = typeof app.privacy.consentMode;
export type Consent = { analytics: boolean; crashReports: boolean };

type Prefs = Pick<PreferencesState, 'analyticsEnabled' | 'crashReportsEnabled' | 'consentAnswered'>;

/** iOS says that somebody under 13 uses the app: no telemetry, whatever was answered before, and no question about it. */
export const isChild = () => useAge.getState().group === 'child';

export function resolveConsent(prefs: Prefs, mode: ConsentMode = app.privacy.consentMode, e2e = IS_E2E, flags: { analytics: boolean; crashReporting: boolean } = features, child = isChild()): Consent {
  if (child) return { analytics: false, crashReports: false };
  const wanted = resolveChoice(prefs, mode, e2e);
  // A module switched off in `features` never starts, whatever the user's setting says.
  return { analytics: wanted.analytics && flags.analytics, crashReports: wanted.crashReports && flags.crashReporting };
}

function resolveChoice(prefs: Prefs, mode: ConsentMode, e2e: boolean): Consent {
  if (e2e) return { analytics: false, crashReports: false };
  const defaults = { analytics: app.privacy.analyticsDefault, crashReports: app.privacy.crashReportsDefault };
  if (mode === 'none') return defaults;
  const fallback = mode === 'optIn' ? { analytics: false, crashReports: false } : defaults;
  return { analytics: prefs.analyticsEnabled ?? fallback.analytics, crashReports: prefs.crashReportsEnabled ?? fallback.crashReports };
}

export function consentNeeded(prefs: Prefs, mode: ConsentMode = app.privacy.consentMode, e2e = IS_E2E, child = isChild()): boolean {
  // Nothing to ask about when both modules are off.
  return mode === 'optIn' && !prefs.consentAnswered && !e2e && !child && (features.analytics || features.crashReporting);
}

/**
 * Runs `start` now, or once the user has answered the optIn choice screen, or once iOS has said that it is a child, who is
 * never asked. Nothing that talks to a third party (RevenueCat, analytics, Sentry) starts before that.
 */
export function afterConsent(start: () => void) {
  if (!consentNeeded(usePreferences.getState())) return start();
  const look = () => {
    if (consentNeeded(usePreferences.getState())) return;
    stops.forEach((stop) => stop());
    start();
  };
  const stops = [usePreferences.subscribe(look), useAge.subscribe(look)];
}
