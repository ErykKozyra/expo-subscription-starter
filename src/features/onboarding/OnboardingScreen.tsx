import { ChevronLeft } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Progress } from '@/components/ui/progress';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { askAge } from '@/features/access/use-access-gate';
import { analytics } from '@/lib/analytics';
import { haptics } from '@/lib/haptics';
import { requestNotificationPermission } from '@/lib/notifications';
import { useAppState } from '@/lib/storage/app-state';
import { cn } from '@/lib/utils';

import { onboardingSteps } from './steps';

const content = onboardingSteps.filter((s) => s.kind !== 'paywall');

async function finish() {
  analytics.track('onboarding_completed');
  await askAge();
  // The access gate takes over: paywall (onboarding placement) or home.
  useAppState.getState().set({ onboardingCompleted: true });
}

export function OnboardingScreen() {
  const { t } = useTranslation();
  const [index, setIndex] = useState(0);
  const answers = useAppState((s) => s.onboardingAnswers);
  const step = content[index];

  useEffect(() => {
    if (step) analytics.track('onboarding_step_viewed', { step: step.id, index });
    else void finish();
  }, [index, step]);

  if (!step) return null;

  const next = () => setIndex((i) => i + 1);
  // Skip jumps over the remaining value steps to the next question, permission or the end.
  const skip = () => {
    const target = content.findIndex((s, i) => i > index && s.kind !== 'value');
    setIndex(target === -1 ? content.length : target);
  };

  const answer = step.kind === 'question' ? answers[step.id] : undefined;

  const footer =
    step.kind === 'permission' ? (
      <>
        <Button size="lg" testID="onboarding-allow" onPress={() => void requestNotificationPermission().finally(next)}>
          <Text>{t(step.allow)}</Text>
        </Button>
        <Button variant="ghost" testID="onboarding-later" onPress={next}>
          <Text>{t(step.later)}</Text>
        </Button>
      </>
    ) : (
      <Button size="lg" testID="onboarding-next" disabled={step.kind === 'question' && !answer} onPress={next}>
        <Text>{t('onboarding.next')}</Text>
      </Button>
    );

  return (
    <Screen testID="onboarding-screen" footer={footer}>
      <View className="min-h-11 flex-row items-center justify-between gap-2">
        {index > 0 ? (
          <Button
            variant="ghost"
            size="icon"
            testID="onboarding-back"
            accessibilityLabel={t('common.back')}
            onPress={() => setIndex(index - 1)}
          >
            <Icon as={ChevronLeft} className="size-6 text-foreground" />
          </Button>
        ) : (
          <View className="size-11" />
        )}
        <Progress
          className="flex-1"
          value={((index + 1) / content.length) * 100}
          accessibilityLabel={t('onboarding.progress', { current: index + 1, total: content.length })}
          testID="onboarding-progress"
        />
        {step.kind === 'value' ? (
          <Button variant="ghost" testID="onboarding-skip" onPress={skip}>
            <Text>{t('onboarding.skip')}</Text>
          </Button>
        ) : (
          <View className="size-11" />
        )}
      </View>

      {/* Reanimated layout animations follow the system Reduce Motion setting by default. */}
      <Animated.View
        key={step.id}
        entering={FadeIn.duration(250)}
        className="flex-1 justify-center gap-4"
        testID={`onboarding-step-${step.id}`}
      >
        <StepBody step={step} answer={answer} />
      </Animated.View>
    </Screen>
  );
}

function StepBody({ step, answer }: { step: (typeof content)[number]; answer: string | string[] | undefined }) {
  const { t } = useTranslation();
  return (
    <>
      {step.kind === 'value' ? (
        <View className="size-20 items-center justify-center self-center rounded-full bg-accent">
          <Icon as={step.icon} className="size-10 text-accent-foreground" />
        </View>
      ) : null}
      <Text variant="h2" className={cn('border-b-0 pb-0', step.kind === 'value' && 'text-center')}>
        {t(step.title)}
      </Text>
      <Text className={cn('text-muted-foreground', step.kind === 'value' && 'text-center')}>{t(step.body)}</Text>
      {step.kind === 'question' ? (
        <View className="gap-3" accessibilityRole="radiogroup">
          {step.options.map((option) => {
            const selected = answer === option.value;
            return (
              <Pressable
                key={option.value}
                testID={`onboarding-option-${option.value}`}
                role="radio"
                aria-checked={selected}
                onPress={() => {
                  haptics.selection();
                  useAppState.getState().answer(step.id, option.value);
                  analytics.track('onboarding_answer', { question: step.id, answer: option.value });
                }}
                className={cn(
                  'min-h-11 justify-center rounded-lg border-2 bg-card px-4 py-3',
                  selected ? 'border-primary' : 'border-border',
                )}
              >
                <Text className="font-medium">{t(option.label)}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </>
  );
}
