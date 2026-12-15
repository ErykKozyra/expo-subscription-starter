import * as Application from 'expo-application';
import * as Device from 'expo-device';
import { Alert, Linking, Platform } from 'react-native';

import { app, resolvePerLanguage } from '@/config/app';
import { currentLanguage, i18n } from '@/lib/i18n';

/** Device facts for support mails. No user content. */
export function supportContext(): string {
  return [
    `App: ${Application.nativeApplicationVersion ?? '?'} (${Application.nativeBuildVersion ?? '?'})`,
    `Device: ${Device.modelName ?? Device.modelId ?? 'unknown'}`,
    `OS: ${Platform.OS} ${Device.osVersion ?? Platform.Version}`,
    `Language: ${currentLanguage()}`,
  ].join('\n');
}

export async function contactSupport(): Promise<void> {
  const name = resolvePerLanguage(app.displayName, currentLanguage());
  const subject = i18n.t('settings.support.mailSubject', { app: name });
  const body = `\n\n---\n${supportContext()}`;
  const url = `mailto:${app.supportEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  if (await Linking.canOpenURL(url)) await Linking.openURL(url);
  else Alert.alert(i18n.t('settings.support.mailUnavailable', { email: app.supportEmail }));
}
