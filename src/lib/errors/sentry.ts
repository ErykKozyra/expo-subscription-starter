// Crash reporting. Off without a DSN, when the user opted out, and in E2E builds (resolveConsent).
// Switching the setting at runtime starts or closes the client.
import * as Sentry from '@sentry/react-native';

import { app } from '@/config/app';
import { env, isConfigured } from '@/config/env';
import { resolveConsent } from '@/features/privacy/consent';
import { useAge } from '@/lib/age';
import { currentLanguage, i18n } from '@/lib/i18n';
import { usePreferences } from '@/lib/storage/preferences';

import { scrubBreadcrumb, scrubEvent } from './scrub';

let running = false;

function apply() {
  const wanted = isConfigured.sentry && resolveConsent(usePreferences.getState()).crashReports;
  if (wanted && !running) {
    Sentry.init({
      dsn: env.sentryDsn,
      sendDefaultPii: false,
      tracesSampleRate: app.sentry.tracesSampleRate,
      attachScreenshot: false,
      attachViewHierarchy: false,
      enableNetworkBreadcrumbs: false, // native HTTP breadcrumbs carry full URLs and bypass beforeBreadcrumb
      enableCaptureFailedRequests: false,
      // No session replay, no feedback widget: neither integration is added.
      integrations: [Sentry.breadcrumbsIntegration({ console: false })],
      beforeBreadcrumb: (breadcrumb) => scrubBreadcrumb(breadcrumb),
      beforeSend: (event) => scrubEvent(event),
    });
    Sentry.setTag('app.language', currentLanguage());
    running = true;
  } else if (!wanted && running) {
    void Sentry.close();
    running = false;
  }
}

/** For errors the app handles itself. No-op while Sentry is not running; beforeSend scrubs it like any other event. */
export function reportError(error: unknown) {
  if (running) Sentry.captureException(error);
}

let started = false;

export function startCrashReporting() {
  if (started) return;
  started = true;
  apply();
  usePreferences.subscribe((state, prev) => {
    if (state.crashReportsEnabled !== prev.crashReportsEnabled || state.consentAnswered !== prev.consentAnswered) apply();
  });
  useAge.subscribe((age, prev) => {
    if (age.group !== prev.group) apply();
  });
  i18n.on('languageChanged', (language: string) => {
    if (running) Sentry.setTag('app.language', language);
  });
}
