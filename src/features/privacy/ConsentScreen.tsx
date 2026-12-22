import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { ListItem, ListSection } from '@/components/ui/list-item';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { features } from '@/config/app';
import { openLegal } from '@/features/paywall/actions';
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
          // null: never asked, so a module switched on in a later version stays off until the user turns it on.
          onPress={() =>
            usePreferences.getState().set({
              analyticsEnabled: features.analytics ? analytics : null,
              crashReportsEnabled: features.crashReporting ? crashReports : null,
              consentAnswered: true,
            })
          }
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
        {features.analytics ? (
          <ListItem kind="switch" testID="consent-analytics" title={t('consent.analytics')} subtitle={t('settings.privacy.analyticsHint')} value={analytics} onValueChange={setAnalytics} />
        ) : null}
        {features.crashReporting ? (
          <ListItem kind="switch" testID="consent-crash-reports" title={t('consent.crashReports')} subtitle={t('settings.privacy.crashReportsHint')} value={crashReports} onValueChange={setCrashReports} />
        ) : null}
      </ListSection>
      <Button variant="link" className="self-center" testID="consent-privacy" accessibilityHint={t('a11y.externalLink')} onPress={() => openLegal('privacy')}>
        <Text>{t('legal.privacy')}</Text>
      </Button>
    </Screen>
  );
}
