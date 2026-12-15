import { PortalHost } from '@rn-primitives/portal';
import { ThemeProvider, DarkTheme, DefaultTheme } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { vars } from 'nativewind';
import { useEffect, useMemo, type ReactNode } from 'react';
import { Appearance, useColorScheme, View } from 'react-native';

import { usePreferences } from '@/lib/storage/preferences';

import { cssVars, palette } from './tokens';

const lightVars = vars(cssVars('light'));
const darkVars = vars(cssVars('dark'));

/** Applies the theme preference app-wide and exposes tokens as CSS variables to NativeWind. */
export function ThemeRoot({ children }: { children: ReactNode }) {
  const theme = usePreferences((s) => s.theme);
  useEffect(() => {
    Appearance.setColorScheme(theme === 'system' ? 'auto' : theme);
  }, [theme]);

  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = palette[scheme];
  const navTheme = useMemo(() => {
    const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: { ...base.colors, primary: colors.primary, background: colors.background, card: colors.background, text: colors.foreground, border: colors.border, notification: colors.destructive },
    };
  }, [scheme, colors]);

  return (
    <ThemeProvider value={navTheme}>
      <View style={[{ flex: 1, backgroundColor: colors.background }, scheme === 'dark' ? darkVars : lightVars]}>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        {children}
        {/* Reusables portals (dialogs, selects, tooltips) render here, inside the token variables. */}
        <PortalHost />
      </View>
    </ThemeProvider>
  );
}
