import { useTranslation } from 'react-i18next';
import { ActivityIndicator, View } from 'react-native';

/** Full-screen spinner. */
export function Loading({ testID }: { testID: string }) {
  const { t } = useTranslation();
  return (
    <View className="bg-background flex-1 items-center justify-center" testID={testID}>
      <ActivityIndicator accessibilityLabel={t('common.loading')} />
    </View>
  );
}
