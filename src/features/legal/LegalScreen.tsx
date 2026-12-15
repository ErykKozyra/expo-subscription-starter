import { useTranslation } from 'react-i18next';

import { SettingsForm, SettingsRow, SettingsSection } from '@/components/system/settings-form';
import { app } from '@/config/app';
import { openLegal } from '@/features/paywall/actions';

/**
 * Business information from config (shown offline), the full business information page (legal form, register and
 * the other optional fields live only there), Terms and Privacy. Two taps from home: Settings, Legal.
 */
export function LegalScreen() {
  const { t } = useTranslation();
  const b = app.legal.businessInfo;
  return (
    <SettingsForm testID="legal-screen">
      <SettingsSection title={t('legal.businessInfo')}>
        <SettingsRow testID="legal-business-name" title={t('legal.name')} value={b.name} />
        <SettingsRow testID="legal-business-address" title={t('legal.address')} subtitle={b.address.join('\n')} />
        <SettingsRow testID="legal-business-email" title={t('legal.email')} value={b.email} />
        {b.vatId ? <SettingsRow testID="legal-business-vat" title={t('legal.vatId')} value={b.vatId} /> : null}
      </SettingsSection>
      <SettingsSection title={t('legal.documents')}>
        <SettingsRow testID="legal-business-info" title={t('legal.businessInfo')} external onPress={() => openLegal('businessInfo')} />
        <SettingsRow testID="legal-terms" title={t('legal.terms')} external onPress={() => openLegal('terms')} />
        <SettingsRow testID="legal-privacy" title={t('legal.privacy')} external onPress={() => openLegal('privacy')} />
      </SettingsSection>
    </SettingsForm>
  );
}
