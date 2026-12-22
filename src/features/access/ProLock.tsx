import { Lock } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';

import { openPaywall } from './pro';

/** Takes the place of a feature the free plan does not have: what Pro adds, and the way to it. */
export function ProLock({ testID, title, body }: { testID: string; title: string; body: string }) {
  const { t } = useTranslation();
  return (
    <Card testID={testID} className="gap-4 py-5">
      <CardHeader className="flex-row items-start gap-3 px-5">
        <View className="size-11 items-center justify-center rounded-full bg-accent">
          <Icon as={Lock} className="size-5 text-accent-foreground" />
        </View>
        <View className="flex-1 gap-1">
          <CardTitle className="leading-6">{title}</CardTitle>
          <CardDescription>{body}</CardDescription>
        </View>
      </CardHeader>
      <CardContent className="px-5">
        <Button testID={`${testID}-upgrade`} onPress={openPaywall}>
          <Text className="text-center">{t('settings.subscription.upgrade')}</Text>
        </Button>
      </CardContent>
    </Card>
  );
}
