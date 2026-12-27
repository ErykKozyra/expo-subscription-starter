// The paywall written in code (features.paywallUi 'code'): sells through RevenueCat, and through the mock store in E2E
// and demo builds, so the tests check what customers see. Rules in docs/PAYWALL-CHECKLIST.md: store price strings only,
// billed amount most prominent, trial and breakdown subordinate, renewal terms, restore and legal links on screen, timeline.
import { Check } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, Pressable, useWindowDimensions, View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { ListItem, ListSection } from '@/components/ui/list-item';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { features } from '@/config/app';
import { REMINDER_DAYS_BEFORE, disableTrialReminder, enableTrialReminder } from '@/features/reminders/trial-reminder';
import { analytics } from '@/lib/analytics';
import { reportError } from '@/lib/errors/sentry';
import { haptics } from '@/lib/haptics';
import { formatDate } from '@/lib/i18n/format';
import { cn } from '@/lib/utils';
import { purchases, PurchasesFailure, type Offer, type Plan } from '@/lib/purchases';
import { trialTimeline } from '@/lib/purchases/model';
import { usePreferences } from '@/lib/storage/preferences';

import { CloseButton } from './CloseButton';
import { LegalLinks } from './LegalLinks';

type Props = {
  offer: Offer;
  headline: string;
  testMode: boolean;
  onPurchased: () => void;
  onClose?: () => void;
};

export function CustomPaywall({ offer, headline, testMode, onPurchased, onClose }: Props) {
  const { t } = useTranslation();
  const initial = offer.plans.find((p) => p.trialDays !== null) ?? offer.plans.find((p) => p.period === 'year') ?? offer.plans[0];
  const [selectedId, setSelectedId] = useState(initial?.id);
  const [busy, setBusy] = useState(false);
  const selected = offer.plans.find((p) => p.id === selectedId) ?? initial;

  // The app's own names, in its language. The store's name follows the country of the Apple Account, so it only opens the terms.
  const nameOf = (plan: Plan) => t(`paywall.plan.${plan.period}`);
  const periodText = (plan: Plan) => (plan.period === 'lifetime' ? '' : t(`paywall.periodUnit.${plan.period}`));
  const billed = (plan: Plan) =>
    plan.period === 'lifetime'
      ? t('paywall.billedLifetime', { price: plan.priceString })
      : t('paywall.billed', { price: plan.priceString, period: periodText(plan) });
  const trialTerms = (plan: Plan) =>
    plan.trialDays === null
      ? null
      : t('paywall.trialThen', { duration: t('duration.day', { count: plan.trialDays }), price: plan.priceString, period: periodText(plan) });

  const buy = async () => {
    if (!selected) return;
    const props = { productId: selected.productId, isTrial: selected.trialDays !== null };
    setBusy(true);
    analytics.track('purchase_started', props);
    try {
      const result = await purchases.purchase(selected);
      analytics.track(({ purchased: 'purchase_completed', cancelled: 'purchase_cancelled', pending: 'purchase_pending' } as const)[result], props);
      if (result === 'purchased') {
        haptics.success();
        onPurchased();
      }
      if (result === 'pending') Alert.alert(t('paywall.purchasePending'));
    } catch (error) {
      analytics.track('purchase_failed', props);
      if (!(error instanceof PurchasesFailure) || error.kind === 'unknown') reportError(error);
      Alert.alert(t('paywall.purchaseFailed'));
    } finally {
      setBusy(false);
    }
  };

  const cta = !selected
    ? ''
    : selected.period === 'lifetime'
      ? t('paywall.ctaBuy')
      : selected.trialDays !== null
        ? t('paywall.ctaTrial')
        : t('paywall.ctaSubscribe');

  // At large text sizes only the button stays pinned: the terms and links under it would cover the plans and the close button.
  const legalPinned = useWindowDimensions().fontScale < 1.2;
  const legal = (
    <>
      {selected ? (
        <Text variant="muted" className="text-center text-xs" testID="paywall-renewal-terms">
          {`${selected.title}. ${
            selected.period === 'lifetime'
              ? t('paywall.lifetimeNote')
              : t('paywall.autoRenew', { price: selected.priceString, period: periodText(selected) })
          }`}
        </Text>
      ) : null}
      <LegalLinks testIDPrefix="paywall" onRestored={onPurchased} restoreDisabled={busy} />
    </>
  );

  return (
    <Screen
      testID="paywall-code"
      footer={
        <>
          <Button size="lg" testID="paywall-purchase" disabled={!selected || busy} onPress={buy}>
            {busy ? (
              <ActivityIndicator />
            ) : (
              <View className="items-center">
                <Text>{cta}</Text>
                {/* The billed amount sits in the button at the same size as the trial offer. */}
                {selected && selected.period !== 'lifetime' && selected.trialDays !== null ? (
                  <Text>{billed(selected)}</Text>
                ) : null}
              </View>
            )}
          </Button>
          {legalPinned ? legal : null}
        </>
      }
    >
      <View className="flex-row items-center justify-between">
        {testMode ? (
          <Badge variant="outline" testID="paywall-test-mode">
            <Text>{t('paywall.testMode')}</Text>
          </Badge>
        ) : (
          <View />
        )}
        {onClose ? <CloseButton testID="paywall-close" onPress={onClose} /> : null}
      </View>

      <Text variant="h2" className="border-b-0 pb-0" testID="paywall-headline">
        {headline}
      </Text>
      <View className="gap-2">
        {(['feature1', 'feature2', 'feature3'] as const).map((key) => (
          <View key={key} className="flex-row items-start gap-2">
            <Icon as={Check} className="mt-0.5 size-5 text-primary" />
            <Text className="flex-1">{t(`paywall.${key}`)}</Text>
          </View>
        ))}
      </View>

      <View className="gap-3" accessibilityRole="radiogroup">
        {offer.plans.map((plan) => {
          const isSelected = plan.id === selected?.id;
          return (
            <Pressable
              key={plan.id}
              testID={`paywall-plan-${plan.period}`}
              role="radio"
              aria-checked={isSelected}
              accessibilityLabel={[isSelected ? t('a11y.planSelected', { plan: nameOf(plan) }) : nameOf(plan), billed(plan), trialTerms(plan)].filter(Boolean).join(', ')}
              onPress={() => {
                haptics.selection();
                setSelectedId(plan.id);
              }}
              className={cn('min-h-11 gap-1 rounded-lg border-2 bg-card p-4', isSelected ? 'border-primary' : 'border-border')}
            >
              <View className="flex-row flex-wrap items-center gap-2">
                <Text className="flex-1 font-medium">{nameOf(plan)}</Text>
                {plan.period === 'year' && offer.plans.length > 1 ? (
                  <Badge variant="secondary">
                    <Text>{t('paywall.bestValue')}</Text>
                  </Badge>
                ) : null}
              </View>
              {/* The billed amount is the most prominent price on the card. */}
              <Text className="text-lg font-semibold">{billed(plan)}</Text>
              {plan.trialDays !== null ? <Text variant="muted">{trialTerms(plan)}</Text> : null}
              {plan.pricePerMonthString ? (
                <Text variant="muted" className="text-xs">
                  {t('paywall.breakdownMonth', { price: plan.pricePerMonthString })}
                </Text>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      {selected?.trialDays ? <TrialTimeline plan={selected} billed={billed(selected)} /> : null}
      {legalPinned ? null : legal}
    </Screen>
  );
}

function TrialTimeline({ plan, billed }: { plan: Plan; billed: string }) {
  const { t } = useTranslation();
  const timeline = trialTimeline(plan.trialDays!);
  const reminder = usePreferences((s) => s.trialReminderEnabled);
  const canRemind = features.localNotifications && features.trialReminder && plan.trialDays! > REMINDER_DAYS_BEFORE;
  const rows = [
    { title: t('paywall.timeline.todayTitle'), body: t('paywall.timeline.todayBody') },
    // Only promise a reminder when one is switched on; otherwise the row says how to get it.
    ...(canRemind
      ? [
          {
            title: t('paywall.timeline.reminderTitle', { day: timeline.reminderDay }),
            body: t(reminder ? 'paywall.timeline.reminderBody' : 'paywall.timeline.reminderOffBody'),
          },
        ]
      : []),
    {
      title: `${t('paywall.timeline.billingTitle', { day: timeline.billingDay })} · ${formatDate(timeline.billingAt)}`,
      body: t('paywall.timeline.billingBody', { price: billed }),
    },
  ];
  return (
    <View className="gap-3" testID="paywall-timeline">
      {rows.map((row, i) => (
        <View key={i} className="flex-row gap-3">
          <View className="items-center">
            <View className={cn('size-3 rounded-full', i === 0 ? 'bg-primary' : 'bg-muted-foreground')} />
            {i < rows.length - 1 ? <View className="w-0.5 flex-1 bg-border" /> : null}
          </View>
          <View className="flex-1 gap-0.5 pb-1">
            <Text className="font-medium">{row.title}</Text>
            <Text variant="muted">{row.body}</Text>
          </View>
        </View>
      ))}
      {canRemind ? (
        <ListSection>
          <ListItem
            kind="switch"
            testID="paywall-trial-reminder"
            title={t('paywall.remindMe')}
            subtitle={reminder ? t('paywall.reminderScheduled', { date: formatDate(timeline.reminderAt) }) : undefined}
            value={reminder}
            onValueChange={(on) => void (on ? enableTrialReminder() : disableTrialReminder())}
          />
        </ListSection>
      ) : null}
    </View>
  );
}
