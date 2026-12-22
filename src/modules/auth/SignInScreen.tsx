import * as AppleAuthentication from 'expo-apple-authentication';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, useColorScheme, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { CloseButton } from '@/features/paywall/CloseButton';
import { analytics } from '@/lib/analytics';

import { isAppleSignInAvailable, signInWithApple } from './apple';
import { isValidEmail, sendEmailCode, verifyEmailCode } from '.';

/** Optional sign-in: Sign in with Apple first, then an emailed one-time code. */
export function SignInScreen() {
  const { t } = useTranslation();
  const dark = useColorScheme() === 'dark';
  const [appleAvailable, setAppleAvailable] = useState(false);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void isAppleSignInAvailable().then(setAppleAvailable);
  }, []);

  const run = async (action: () => Promise<void>, failure: string) => {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch {
      setError(failure);
    } finally {
      setBusy(false);
    }
  };

  const apple = () =>
    run(async () => {
      // Cancelling the Apple sheet is not an error: nothing is shown.
      if ((await signInWithApple()) === 'signedIn') {
        analytics.track('sign_in_completed', { method: 'apple' });
        router.back();
      }
    }, t('account.signInFailed'));

  const sendCode = () => {
    if (!isValidEmail(email)) return setError(t('account.invalidEmail'));
    return run(async () => {
      await sendEmailCode(email);
      setStep('code');
    }, t('account.signInFailed'));
  };

  const verify = () =>
    run(async () => {
      await verifyEmailCode(email, code);
      router.back();
    }, t('account.signInFailed'));

  return (
    <Screen testID="signin-screen">
      <CloseButton testID="signin-close" onPress={() => router.back()} />
      <View className="flex-1 justify-center gap-4">
        <Text variant="h2" className="border-b-0 pb-0">
          {t('account.signInTitle')}
        </Text>
        <Text className="text-muted-foreground">{t('account.signInBody')}</Text>

        {appleAvailable && step === 'email' ? (
          <View testID="signin-apple" className="gap-4">
            <AppleAuthentication.AppleAuthenticationButton
              buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
              buttonStyle={dark ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE : AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
              cornerRadius={8}
              style={{ height: 48 }}
              onPress={() => void apple()}
            />
            <Text variant="muted" className="text-center">
              {t('account.or')}
            </Text>
          </View>
        ) : null}

        {step === 'email' ? (
          <View className="gap-3">
            <Input
              testID="signin-email"
              value={email}
              onChangeText={setEmail}
              placeholder={t('account.emailPlaceholder')}
              accessibilityLabel={t('account.emailLabel')}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect={false}
              textContentType="emailAddress"
            />
            <Button size="lg" testID="signin-send-code" disabled={busy} onPress={() => void sendCode()}>
              {busy ? <ActivityIndicator /> : <Text>{t('account.sendCode')}</Text>}
            </Button>
          </View>
        ) : (
          <View className="gap-3">
            <Text variant="muted">{t('account.codeSent', { email: email.trim() })}</Text>
            <Input
              testID="signin-code"
              value={code}
              onChangeText={setCode}
              accessibilityLabel={t('account.codeLabel')}
              placeholder={t('account.codeLabel')}
              keyboardType="number-pad"
              autoComplete="one-time-code"
              textContentType="oneTimeCode"
              maxLength={8}
            />
            <Button size="lg" testID="signin-verify" disabled={busy || code.trim().length < 6} onPress={() => void verify()}>
              {busy ? <ActivityIndicator /> : <Text>{t('account.verify')}</Text>}
            </Button>
            <Button variant="ghost" testID="signin-change-email" onPress={() => setStep('email')}>
              <Text>{t('account.changeEmail')}</Text>
            </Button>
          </View>
        )}

        {error ? (
          <Text testID="signin-error" className="text-destructive" accessibilityRole="alert">
            {error}
          </Text>
        ) : null}
      </View>
    </Screen>
  );
}
