import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, useWindowDimensions, View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { cn } from '@/lib/utils';

type Props = {
  children: ReactNode;
  testID: string;
  scroll?: boolean;
  edges?: Edge[];
  /** Pinned to the bottom, outside the scroll view (primary actions). */
  footer?: ReactNode;
  className?: string;
};

// In a window on an iPad the three dots of the window lie over the top corner. Only this safe area counts them.
// The sides matter on an iPhone Duo: its camera and clock stand on the right.
const windowDots = Platform.OS === 'ios' && Platform.constants.systemName === 'iPadOS' ? 'vertical' : undefined;

export function Screen({ children, testID, scroll = true, edges = ['top', 'bottom', 'left', 'right'], footer, className }: Props) {
  const windowHeight = useWindowDimensions().height;
  const [height, setHeight] = useState(windowHeight);
  return (
    <SafeAreaView
      edges={edges}
      cornerAdaptation={windowDots}
      className="flex-1 bg-background"
      testID={testID}
      onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
    >
      {/*
        Keeps the footer and the focused field above the keyboard. It sits inside the safe area, so the bottom inset is
        not added on top of the keyboard. It only knows its position inside this screen, so a screen that starts lower
        than the window (modal sheet, native header) passes that distance.
        shortcut: assumes the screen reaches the bottom of the window, measure it natively for iPad form sheets.
      */}
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={windowHeight - height}>
        {scroll ? (
          <ScrollView
            className="flex-1"
            // Insets content below translucent native headers (iOS 26+ glass headers).
            contentInsetAdjustmentBehavior="automatic"
            contentContainerClassName={cn('grow gap-4 px-5 py-4', className)}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
        ) : (
          <View className={cn('flex-1 gap-4 px-5 py-4', className)}>{children}</View>
        )}
        {footer ? <View className="gap-2 px-5 pb-2 pt-3">{footer}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
