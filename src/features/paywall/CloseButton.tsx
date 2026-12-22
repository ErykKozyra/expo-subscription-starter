import { X } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';

export function CloseButton({ testID, onPress }: { testID: string; onPress: () => void }) {
  const { t } = useTranslation();
  return (
    <View className="flex-row justify-end">
      <Button variant="ghost" size="icon" testID={testID} accessibilityLabel={t('a11y.close')} onPress={onPress}>
        <Icon as={X} className="text-muted-foreground size-6" />
      </Button>
    </View>
  );
}
