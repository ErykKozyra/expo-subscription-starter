import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Alert, Platform } from 'react-native';

import { SettingsRow, SettingsSection } from '@/components/system/settings-form';
import { restorePurchases } from '@/features/paywall/actions';
import { formatDate } from '@/lib/i18n/format';
import { purchases, useSubscription } from '@/lib/purchases';

const run = (action: () => Promise<void>, error: string) => () => void action().catch(() => Alert.alert(error));

export function SubscriptionSection() {
  const { t } = useTranslation();
  const { active, subscription: sub, configured } = useSubscription();

  const status = !active
    ? undefined
    : sub.lifetime
      ? t('settings.subscription.lifetime')
      : sub.expiresAt === null
        ? undefined
        : sub.trial
          ? t('settings.subscription.trialEnds', { date: formatDate(sub.expiresAt) })
          : sub.willRenew
            ? t('settings.subscription.renews', { date: formatDate(sub.expiresAt) })
            : t('settings.subscription.expires', { date: formatDate(sub.expiresAt) });

  // A store subscription the user can still cancel (not lifetime, still renewing).
  const cancellable = active && sub.active && !sub.lifetime && sub.willRenew;
  const error = t('common.errorGeneric');

  return (
    <SettingsSection title={t('settings.subscription.section')} footer={configured ? undefined : t('settings.subscription.unavailable')}>
      <SettingsRow
        testID="settings-subscription-status"
        title={active ? t('settings.subscription.pro') : t('settings.subscription.free')}
        subtitle={status}
      />
      {!active && configured ? (
        <SettingsRow testID="settings-upgrade" title={t('settings.subscription.upgrade')} onPress={() => router.push('/upgrade?placement=settings_upgrade')} />
      ) : null}
      {configured ? <SettingsRow testID="settings-restore" title={t('settings.subscription.restore')} onPress={() => void restorePurchases()} /> : null}
      {active && sub.active && !sub.lifetime && configured ? (
        <SettingsRow testID="settings-manage" title={t('settings.subscription.manage')} onPress={run(purchases.manage, error)} />
      ) : null}
      {cancellable && configured ? (
        // Goes straight to the system subscription page; retention offers live only in Manage.
        <SettingsRow testID="settings-cancel-subscription" title={t('settings.subscription.cancel')} onPress={run(purchases.cancel, error)} />
      ) : null}
      {!active && configured && Platform.OS === 'ios' ? (
        <SettingsRow testID="settings-redeem" title={t('settings.subscription.redeem')} onPress={run(purchases.redeemCode, error)} />
      ) : null}
    </SettingsSection>
  );
}
