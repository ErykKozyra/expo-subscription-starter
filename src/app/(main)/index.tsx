import { router } from 'expo-router';
import { Settings } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { useSubscription } from '@/lib/purchases';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';

export default function Home() {
  const { t } = useTranslation();
  const isPro = useSubscription().active;
  return (
    <Screen testID="home-screen" scroll={false} className="items-center justify-center">
      <View className="absolute end-3 top-1">
        <Button
          testID="home-settings"
          variant="ghost"
          size="icon"
          accessibilityLabel={t('home.openSettings')}
          onPress={() => router.push('/settings')}
        >
          <Icon as={Settings} size={24} />
        </Button>
      </View>
      <View className="items-center gap-3">
        <Text variant="h1" testID="home-title">
          {t('home.title')}
        </Text>
        <Text variant="lead" className="text-center">
          {t('home.subtitle')}
        </Text>
        <Badge testID={isPro ? 'home-badge-pro' : 'home-badge-free'} variant={isPro ? 'default' : 'secondary'}>
          <Text maxFontSizeMultiplier={1.5}>{isPro ? t('home.badgePro') : t('home.badgeFree')}</Text>
        </Badge>
      </View>
    </Screen>
  );
}
