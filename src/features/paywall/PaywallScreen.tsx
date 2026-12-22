import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { PURCHASES_ERROR_CODE, type PurchasesOffering } from 'react-native-purchases';
import RevenueCatUI, { CustomVariableValue } from 'react-native-purchases-ui';

import { Loading } from '@/components/ui/loading';
import { app, features } from '@/config/app';
import { IS_DEMO_DATA } from '@/config/env';
import { analytics } from '@/lib/analytics';
import { offerTrialReminder } from '@/features/reminders/trial-reminder';
import { purchases, PurchasesFailure, refreshSubscription, type Offer, type Placement, type PurchasesErrorKind } from '@/lib/purchases';
import { trialDaysFromIntro } from '@/lib/purchases/model';
import { useAppState } from '@/lib/storage/app-state';

import { CustomPaywall } from './CustomPaywall';
import { PaywallUnavailable } from './PaywallUnavailable';

const TIMEOUT_MS = 10_000;

type Load = { status: 'loading' } | { status: 'ready'; offer: Offer } | { status: 'none' } | { status: 'error'; kind: PurchasesErrorKind };

async function loadOffer(placement: Placement): Promise<Load> {
  try {
    const offer = await Promise.race([
      purchases.getOffer(placement),
      new Promise<never>((_, reject) => setTimeout(() => reject(new PurchasesFailure('network', 'timeout')), TIMEOUT_MS)),
    ]);
    return offer && offer.plans.length > 0 ? { status: 'ready', offer } : { status: 'none' };
  } catch (error) {
    return { status: 'error', kind: error instanceof PurchasesFailure ? error.kind : 'unknown' };
  }
}

type Props = {
  placement: Placement;
  /** Null hides the close button (hard paywall at launch). */
  onClose: (() => void) | null;
  /** Called after a purchase or restore that granted the entitlement. */
  onUnlocked: () => void;
};

export function PaywallScreen({ placement, onClose, onUnlocked }: Props) {
  const { t } = useTranslation();
  const goal = useAppState((s) => s.onboardingAnswers.goal);
  const [load, setLoad] = useState<Load>({ status: 'loading' });

  const [attempt, setAttempt] = useState(0);
  const started = useRef<{ productId: string; isTrial: boolean } | null>(null);
  const unlocked = useRef(false);
  useEffect(() => {
    let current = true;
    void loadOffer(placement).then((next) => current && setLoad(next));
    return () => {
      current = false;
    };
  }, [placement, attempt]);

  const offerId = load.status === 'ready' ? load.offer.id : 'none';
  useEffect(() => {
    if (load.status !== 'ready') return;
    analytics.track('paywall_shown', { placement, offering: offerId });
  }, [load.status, offerId, placement]);

  const close = onClose
    ? () => {
        analytics.track('paywall_closed', { placement, offering: offerId });
        onClose();
      }
    : null;

  // Soft mode with no offering means "no paywall at launch": continue straight away. A paywall the user opened stays and says why.
  const skip = placement === 'onboarding' && load.status === 'none' && features.paywallMode === 'soft' && close;
  useEffect(() => {
    if (skip) skip();
  }, [skip]);

  if (load.status === 'loading' || skip) return <Loading testID="paywall-loading" />;

  if (load.status !== 'ready') {
    const reason = load.status === 'error' ? load.kind : 'unknown';
    return (
      <PaywallUnavailable
        reason={reason}
        onRetry={() => {
          setLoad({ status: 'loading' });
          void refreshSubscription();
          setAttempt((a) => a + 1);
        }}
        onClose={close ?? undefined}
      />
    );
  }

  const headline = t(goal === 'organize' || goal === 'saveTime' || goal === 'explore' ? `paywall.headline.${goal}` : 'paywall.headline.default');

  if (purchases.kind === 'revenuecat' && features.paywallUi === 'revenuecat') {
    const unlock = () => {
      unlocked.current = true;
      onUnlocked();
    };
    return (
      <View className="bg-background flex-1" testID="paywall-revenuecat">
        <RevenueCatUI.Paywall
          style={{ flex: 1 }}
          options={{ offering: load.offer.ref as PurchasesOffering, displayCloseButton: close !== null, customVariables: { headline: CustomVariableValue.string(headline) } }}
          onPurchaseStarted={({ packageBeingPurchased: pkg }) => {
            started.current = { productId: pkg.product.identifier, isTrial: trialDaysFromIntro(pkg.product.introPrice) !== null };
            analytics.track('purchase_started', started.current);
          }}
          onPurchaseCompleted={() => {
            if (started.current) analytics.track('purchase_completed', started.current);
            unlock();
            void offerTrialReminder();
          }}
          onPurchaseCancelled={() => started.current && analytics.track('purchase_cancelled', started.current)}
          onPurchaseError={({ error }) => started.current && analytics.track(error.code === PURCHASES_ERROR_CODE.PAYMENT_PENDING_ERROR ? 'purchase_pending' : 'purchase_failed', started.current)}
          onRestoreCompleted={({ customerInfo }) => {
            const hasEntitlement = customerInfo.entitlements.active[app.purchases.entitlementId] !== undefined;
            analytics.track('restore_completed', { hasEntitlement });
            if (hasEntitlement) unlock();
          }}
          // RevenueCat also calls this right after a purchase, when onUnlocked has already left the screen.
          onDismiss={() => {
            if (!unlocked.current) close?.();
          }}
        />
      </View>
    );
  }

  // Screenshot builds show the paywall as customers see it, without the test badge.
  return <CustomPaywall offer={load.offer} headline={headline} testMode={purchases.kind === 'mock' && !IS_DEMO_DATA} onPurchased={onUnlocked} onClose={close ?? undefined} />;
}
