import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

type Props = {
  children: ReactNode;
  testID: string;
  scroll?: boolean;
  edges?: Edge[];
  /** Pinned to the bottom, outside the scroll view (primary actions). */
  footer?: ReactNode;
  className?: string;
};

export function Screen({ children, testID, scroll = true, edges = ['top', 'bottom'], footer, className = '' }: Props) {
  return (
    <SafeAreaView edges={edges} className="flex-1 bg-background" testID={testID}>
      {scroll ? (
        <ScrollView
          className="flex-1"
          // Insets content below translucent native headers (iOS 26+ glass headers).
          contentInsetAdjustmentBehavior="automatic"
          contentContainerClassName={`grow px-5 py-4 gap-4 ${className}`} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View className={`flex-1 px-5 py-4 gap-4 ${className}`}>{children}</View>
      )}
      {footer ? <View className="gap-2 px-5 pb-2 pt-3">{footer}</View> : null}
    </SafeAreaView>
  );
}
