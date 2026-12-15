import * as WebBrowser from 'expo-web-browser';
import { Alert } from 'react-native';

import { app, resolvePerLanguage } from '@/config/app';
import { analytics } from '@/lib/analytics';
import { currentLanguage, i18n } from '@/lib/i18n';
import { purchases, PurchasesFailure, setSubscription } from '@/lib/purchases';

const legalUrls = { terms: app.legal.termsUrl, privacy: app.legal.privacyUrl, businessInfo: app.legal.businessInfoUrl };

export function openLegal(kind: keyof typeof legalUrls) {
  void WebBrowser.openBrowserAsync(resolvePerLanguage(legalUrls[kind], currentLanguage()));
}

/** Restore with translated feedback. Returns true when the entitlement is active afterwards. */
export async function restorePurchases(): Promise<boolean> {
  try {
    const subscription = await purchases.restore();
    setSubscription(subscription);
    analytics.track('restore_completed', { hasEntitlement: subscription.active });
    Alert.alert(i18n.t(subscription.active ? 'paywall.restoreSuccess' : 'paywall.restoreNone'));
    return subscription.active;
  } catch (error) {
    const kind = error instanceof PurchasesFailure ? error.kind : 'unknown';
    Alert.alert(i18n.t(kind === 'notConfigured' ? 'paywall.notConfigured' : kind === 'network' ? 'paywall.offlineTitle' : 'common.errorGeneric'));
    return false;
  }
}
