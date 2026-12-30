import * as Crypto from 'expo-crypto';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { desc } from 'drizzle-orm';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, View } from 'react-native';

import { router } from 'expo-router';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ListItem, ListSection } from '@/components/ui/list-item';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { app, features, languageCodes, languages, type Language } from '@/config/app';
import { IS_E2E, isConfigured } from '@/config/env';
import { db } from '@/db/client';
import { useBackupActions } from '@/features/backup/use-backup-actions';
import { analytics } from '@/lib/analytics';
import { describePending, requestNotificationPermission, scheduleNotification } from '@/lib/notifications';
import { completeCoreAction } from '@/lib/review';
import { items } from '@/db/schema';
import { currentLanguage, deviceLanguage, setLanguage, setPseudoLocale } from '@/lib/i18n';
import { countMissingKeys } from '@/lib/i18n/keys';
import { resources } from '@/locales/resources';
import { useAppState } from '@/lib/storage/app-state';
import { usePreferences } from '@/lib/storage/preferences';

import { AgeDebugSection } from './AgeDebugSection';
import { PurchasesDebugSection } from './PurchasesDebugSection';
import { debugSections } from './sections';

const intlSupport = ['DateTimeFormat', 'NumberFormat', 'PluralRules', 'RelativeTimeFormat', 'ListFormat']
  .map((api) => `${api}: ${typeof (Intl as Record<string, unknown>)[api] === 'function' ? 'yes' : 'NO'}`)
  .join(', ');

// Debug screen text is English on purpose: it never ships in release builds.
export function DebugScreen() {
  useTranslation(); // re-render on language change
  const language = currentLanguage();
  const missing = countMissingKeys(resources.en, resources[language] ?? {}, language);
  const pseudo = useAppState((s) => s.pseudoLocale);
  const { importLastExport } = useBackupActions();
  const [crash, setCrash] = useState(false);
  if (crash) throw new Error('Debug render error');
  const { data: rows } = useLiveQuery(db.select().from(items).orderBy(desc(items.createdAt)).limit(20));

  const switchLanguage = (code: Language) => {
    usePreferences.getState().set({ language: code });
    void setLanguage(code);
  };

  return (
    <Screen testID="debug-screen" edges={['bottom']}>
      <Button testID="debug-ui-gallery" variant="outline" onPress={() => router.push('/debug/ui')}>
        <Text>UI kit gallery</Text>
      </Button>
      <Card>
        <CardHeader>
          <CardTitle>Config</CardTitle>
        </CardHeader>
        <CardContent className="gap-2">
          <Text variant="muted" selectable>
            {JSON.stringify({ slug: app.slug, bundleId: app.iosBundleId, version: app.marketingVersion, features, consent: app.privacy.consentMode }, null, 1)}
          </Text>
          <Text variant="muted" selectable testID="debug-env">
            {`E2E: ${IS_E2E}  configured: ${JSON.stringify(isConfigured)}`}
          </Text>
        </CardContent>
      </Card>

      <PurchasesDebugSection />
      <AgeDebugSection />
      {debugSections.map((Section, i) => (
        <Section key={i} />
      ))}

      <ListSection title="Locale">
        <ListItem kind="info" testID="debug-language" title="App language" value={`${language} (device: ${deviceLanguage()})`} />
        <ListItem kind="info" testID="debug-missing-keys" title="Missing translation keys" value={String(missing)} />
        <ListItem kind="info" testID="debug-intl" title="Hermes Intl" subtitle={intlSupport} />
        {__DEV__ ? (
          <ListItem
            kind="switch"
            testID="debug-pseudo-locale"
            title="Pseudo-locale"
            subtitle="Brackets and +40% length"
            value={pseudo}
            onValueChange={(on) => {
              useAppState.getState().set({ pseudoLocale: on });
              setPseudoLocale(on);
            }}
          />
        ) : null}
      </ListSection>
      <View className="flex-row flex-wrap gap-2">
        {languageCodes.map((code) => (
          <Button key={code} testID={`debug-lang-${code}`} variant="secondary" size="sm" onPress={() => switchLanguage(code)}>
            <Text>{languages[code].nativeName}</Text>
          </Button>
        ))}
      </View>

      <ListSection title="Services">
        <ListItem kind="info" testID="debug-analytics" title="Analytics provider" value={analytics.enabled ? 'on' : 'off'} />
      </ListSection>
      <View className="flex-row flex-wrap gap-2">
        <Button testID="debug-analytics-test" variant="secondary" size="sm" onPress={() => analytics.track('app_open')}>
          <Text>Send test event</Text>
        </Button>
        <Button
          testID="debug-test-notification"
          variant="secondary"
          size="sm"
          onPress={() =>
            void requestNotificationPermission().then((permission) =>
              permission === 'granted'
                ? scheduleNotification({
                    id: 'debug-test',
                    title: 'notifications.testTitle',
                    body: 'notifications.testBody',
                    params: { language: languages[language].nativeName },
                    trigger: { type: 'date', at: Date.now() + 10_000 },
                  })
                : undefined,
            )
          }
        >
          <Text>Test notification in 10 s</Text>
        </Button>
        <Button testID="debug-pending-notifications" variant="secondary" size="sm" onPress={() => void describePending().then((list) => Alert.alert('Pending notifications', list))}>
          <Text>Pending notifications</Text>
        </Button>
        <Button testID="debug-throw" variant="destructive" size="sm" onPress={() => setCrash(true)}>
          <Text>Throw render error</Text>
        </Button>
      </View>

      <ListSection title="Database (items)">
        <ListItem kind="info" testID="debug-db-count" title="Rows" value={String(rows.length)} />
        {rows.map((row) => (
          <ListItem key={row.id} kind="info" testID={`debug-item-${row.id}`} title={row.title} value={row.createdAt.toISOString()} />
        ))}
      </ListSection>
      <Button
        testID="debug-db-add"
        variant="secondary"
        onPress={() => {
          const now = new Date();
          void db.insert(items).values({ id: Crypto.randomUUID(), title: `Item ${now.toLocaleTimeString()}`, createdAt: now, updatedAt: now }).run();
          // Stands in for the app's core action (activation event, review prompt thresholds).
          void completeCoreAction();
        }}
      >
        <Text>Add item</Text>
      </Button>
      {/* The system Files picker is out of the E2E driver's reach; this uses the same import path. */}
      {IS_E2E ? (
        <Button testID="debug-import-last-export" variant="secondary" onPress={() => void importLastExport()}>
          <Text>Import last export</Text>
        </Button>
      ) : null}
    </Screen>
  );
}
