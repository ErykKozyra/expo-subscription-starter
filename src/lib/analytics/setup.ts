// Picks the analytics provider from config and consent, and switches it at runtime when the
// user changes the privacy setting. No-op without an app id and namespace, when opted out, or in E2E.
import { getLocales } from 'expo-localization';

import { env, isConfigured } from '@/config/env';
import { isChild, resolveConsent } from '@/features/privacy/consent';
import { useAge } from '@/lib/age';
import { currentLanguage } from '@/lib/i18n';
import { purchases } from '@/lib/purchases';
import { usePreferences } from '@/lib/storage/preferences';

import { setAnalyticsProvider, type AnalyticsProvider } from '.';
import { clearTelemetryQueue, createTelemetryDeckProvider, hashedUserId } from './providers/telemetrydeck';

const devConsole: AnalyticsProvider = {
  track: (name, properties) => console.log('[analytics]', name, properties),
  flush: async () => {},
};

let telemetryDeck: ReturnType<typeof createTelemetryDeckProvider> | null = null;

const context = () => ({ 'App.language': currentLanguage(), 'App.region': getLocales()[0]?.regionCode ?? 'unknown' });

function apply() {
  const allowed = resolveConsent(usePreferences.getState()).analytics;
  if (allowed && isConfigured.telemetryDeck) {
    if (telemetryDeck) return;
    const provider = createTelemetryDeckProvider({ appId: env.telemetryDeckAppId, namespace: env.telemetryDeckNamespace, testMode: __DEV__, context });
    telemetryDeck = provider;
    setAnalyticsProvider(provider);
    // Joins RevenueCat purchase events with app signals (RevenueCat TelemetryDeck integration).
    // Skipped when the user opted out while the hash was computed.
    void hashedUserId().then((id) => {
      if (telemetryDeck === provider) purchases.setAttributes({ $telemetryDeckAppId: env.telemetryDeckAppId, $telemetryDeckUserId: id });
    });
    return;
  }
  // Not allowed (opted out, optIn unanswered, no app id): nothing stays queued to be sent later.
  clearTelemetryQueue();
  // A child on a phone where the statistics were on before: RevenueCat still knows their id.
  if (telemetryDeck || (isChild() && resolveConsent(usePreferences.getState(), undefined, undefined, undefined, false).analytics)) {
    telemetryDeck?.dispose();
    telemetryDeck = null;
    purchases.setAttributes({ $telemetryDeckAppId: null, $telemetryDeckUserId: null });
  }
  setAnalyticsProvider(allowed && __DEV__ ? devConsole : null);
}

let started = false;

export function startAnalytics() {
  if (started) return;
  started = true;
  apply();
  usePreferences.subscribe((state, prev) => {
    if (state.analyticsEnabled !== prev.analyticsEnabled || state.consentAnswered !== prev.consentAnswered) apply();
  });
  useAge.subscribe((age, prev) => {
    if (age.group !== prev.group) apply();
  });
}
