import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { ListItem, ListSection } from '@/components/ui/list-item';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { usePreferences } from '@/lib/storage/preferences';

/** optIn consent mode: one choice before any analytics or crash reporting SDK starts. Both start off. */
export function ConsentScreen() {
  const { t } = useTranslation();
  const [analytics, setAnalytics] = useState(false);
  const [crashReports, setCrashReports] = useState(false);
  return (
    <Screen
      testID="consent-screen"
      className="justify-center"
      footer={
        <Button
          size="lg"
          testID="consent-confirm"
          onPress={() => usePreferences.getState().set({ analyticsEnabled: analytics, crashReportsEnabled: crashReports, consentAnswered: true })}
        >
          <Text>{t('consent.confirm')}</Text>
        </Button>
      }
    >
      <Text variant="h2" className="border-b-0 pb-0">
        {t('consent.title')}
      </Text>
      <Text className="text-muted-foreground">{t('consent.body')}</Text>
      <ListSection>
        <ListItem kind="switch" testID="consent-analytics" title={t('consent.analytics')} subtitle={t('settings.privacy.analyticsHint')} value={analytics} onValueChange={setAnalytics} />
        <ListItem kind="switch" testID="consent-crash-reports" title={t('consent.crashReports')} subtitle={t('settings.privacy.crashReportsHint')} value={crashReports} onValueChange={setCrashReports} />
      </ListSection>
    </Screen>
  );
}
