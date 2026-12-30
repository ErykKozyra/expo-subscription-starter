import '../../global.css';

import * as Sentry from '@sentry/react-native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Loading } from '@/components/ui/loading';
import { features } from '@/config/app';
import { DEBUG_TOOLS, IS_DEMO_DATA } from '@/config/env';
import { seedDemoData } from '@/db/demo';
import { useDatabaseStudio } from '@/db/studio';
import { useDatabaseMigrations } from '@/db/migrate';
import { useAccessGate, waitForAge } from '@/features/access/use-access-gate';
import { afterConsent } from '@/features/privacy/consent';
import { ErrorFallback } from '@/features/errors/ErrorFallback';
import { MigrationErrorScreen } from '@/features/errors/MigrationErrorScreen';
import { startTrialReminder } from '@/features/reminders/trial-reminder';
import { startAge } from '@/lib/age/tester';
import { analytics } from '@/lib/analytics';
import { startAnalytics } from '@/lib/analytics/setup';
import { startCrashReporting } from '@/lib/errors/sentry';
import { initI18n } from '@/lib/i18n';
import { startNotifications } from '@/lib/notifications';
import { startPurchases } from '@/lib/purchases';
import { useAppState } from '@/lib/storage/app-state';
import { usePreferences } from '@/lib/storage/preferences';
import { ThemeRoot } from '@/theme/ThemeRoot';

void SplashScreen.preventAutoHideAsync();

// Stores hydrate synchronously from MMKV, so i18n starts in the saved language.
initI18n(usePreferences.getState().language, useAppState.getState().pseudoLocale);
startAge();
// Purchases subscribe to the consent answer first, so they are configured before analytics sets attributes.
afterConsent(startPurchases);
// The account module follows purchases, so logIn finds RevenueCat configured. Required lazily: with auth off its
// code (and the URL polyfill it loads) never runs.
// eslint-disable-next-line @typescript-eslint/no-require-imports -- lazy require: the module's code must not run while its flag is off
if (features.auth) afterConsent(() => (require('@/modules/auth') as typeof import('@/modules/auth')).startAuth());
// eslint-disable-next-line @typescript-eslint/no-require-imports -- lazy require: the module's code must not run while its flag is off
if (features.remotePush) afterConsent(() => (require('@/modules/push') as typeof import('@/modules/push')).startPush());
startNotifications();
startTrialReminder();
// The splash stays until the phone has said whether a child uses the app: a fraction of a second, three at most. Analytics
// and Sentry start only with consent (optIn mode waits for the consent screen), and never for a child.
void waitForAge().then(() => {
  startCrashReporting();
  startAnalytics();
  analytics.track('app_open');
});

function RootLayout() {
  useDatabaseStudio();
  const migrations = useDatabaseMigrations();
  const gate = useAccessGate();
  // The splash stays up while migrations run and the customer info loads (bounded by a timeout).
  const ready = migrations.status === 'error' || (migrations.status === 'ready' && gate !== 'loading');
  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);
  useEffect(() => {
    if (IS_DEMO_DATA && migrations.status === 'ready') void seedDemoData();
  }, [migrations.status]);

  // Before the first screen the splash covers the wait. Later waits (onboarding finished before the store answered, a
  // migration tried again) need something on screen.
  const [shown, setShown] = useState(false);
  if (ready && !shown) setShown(true);

  if (!ready && !shown) return null;
  return (
    <ThemeRoot>
      <Sentry.ErrorBoundary fallback={({ resetError }) => <ErrorFallback resetError={resetError} />}>
        {migrations.status === 'error' ? <MigrationErrorScreen onRetry={migrations.retry} /> : ready ? <AppStack /> : <Loading testID="app-loading" />}
      </Sentry.ErrorBoundary>
    </ThemeRoot>
  );
}

export default Sentry.wrap(RootLayout);

function AppStack() {
  const { t } = useTranslation();
  const gate = useAccessGate();
  // Tapping a push opens an in-app route, so it waits for the mounted navigator and the home gate.
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- lazy require: the module's code must not run while its flag is off
    if (features.remotePush && gate === 'home') (require('@/modules/push') as typeof import('@/modules/push')).startPushNavigation();
  }, [gate]);
  return (
    <Stack screenOptions={{ headerShown: false, headerBackButtonDisplayMode: 'minimal' }}>
      <Stack.Protected guard={gate === 'consent'}>
        <Stack.Screen name="consent" />
      </Stack.Protected>
      <Stack.Protected guard={gate === 'onboarding'}>
        <Stack.Screen name="onboarding" />
      </Stack.Protected>
      <Stack.Protected guard={gate === 'paywall'}>
        <Stack.Screen name="paywall" />
      </Stack.Protected>
      <Stack.Protected guard={gate === 'home'}>
        <Stack.Screen name="(main)/index" />
        <Stack.Screen name="settings/index" options={{ headerShown: true, title: t('settings.title') }} />
        <Stack.Screen name="settings/language" options={{ headerShown: true, title: t('settings.preferences.language') }} />
        <Stack.Screen name="legal" options={{ headerShown: true, title: t('legal.title') }} />
        <Stack.Screen name="upgrade" options={{ presentation: 'modal' }} />
      </Stack.Protected>
      <Stack.Protected guard={gate === 'home' && features.auth}>
        <Stack.Screen name="account/sign-in" options={{ presentation: 'modal' }} />
        <Stack.Screen name="account/deleted" options={{ gestureEnabled: false }} />
      </Stack.Protected>
      <Stack.Protected guard={gate === 'home' && DEBUG_TOOLS}>
        <Stack.Screen name="debug/index" options={{ headerShown: true, title: t('settings.debug') }} />
        <Stack.Screen name="debug/ui" options={{ headerShown: true, title: 'UI kit' }} />
      </Stack.Protected>
    </Stack>
  );
}
