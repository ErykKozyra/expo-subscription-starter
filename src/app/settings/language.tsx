import { useTranslation } from 'react-i18next';

import { SettingsForm, SettingsRow, SettingsSection } from '@/components/system/settings-form';
import { languageCodes, languages, type Language } from '@/config/app';
import { analytics } from '@/lib/analytics';
import { currentLanguage, resolveLanguage, setLanguage } from '@/lib/i18n';
import { usePreferences } from '@/lib/storage/preferences';

export default function LanguageScreen() {
  const { t } = useTranslation();
  const current = usePreferences((s) => s.language);
  const choose = (language: Language | 'system') => {
    const from = currentLanguage();
    usePreferences.getState().set({ language });
    void setLanguage(language);
    if (resolveLanguage(language) !== from) analytics.track('language_changed', { from, to: resolveLanguage(language) });
  };
  return (
    <SettingsForm testID="language-screen">
      <SettingsSection>
        <SettingsRow testID="language-option-system" title={t('settings.preferences.system')} selected={current === 'system'} onPress={() => choose('system')} />
        {languageCodes.map((code) => (
          <SettingsRow key={code} testID={`language-option-${code}`} title={languages[code].nativeName} selected={current === code} onPress={() => choose(code)} />
        ))}
      </SettingsSection>
    </SettingsForm>
  );
}
