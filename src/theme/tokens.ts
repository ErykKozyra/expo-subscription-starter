// Design tokens: the one file to edit when restyling an app (guideline 4.3: every app looks
// its own). Consumed by tailwind.config.ts (as CSS variables, shadcn/Reusables names), by
// ThemeRoot (sets the variables per color scheme) and by non-Tailwind code via useColors()
// (status bar, navigation, Expo UI text colors, notification color). Plain data.
import { app } from '../config/app';

export const palette = {
  light: {
    background: '#FFFFFF',
    foreground: '#111318',
    card: '#FFFFFF',
    cardForeground: '#111318',
    popover: '#FFFFFF',
    popoverForeground: '#111318',
    primary: app.colors.brand,
    primaryForeground: '#FFFFFF',
    secondary: '#F1F3F6',
    secondaryForeground: '#111318',
    muted: '#F1F3F6',
    mutedForeground: '#5B606B',
    accent: '#E8EDFD',
    accentForeground: '#1B2B66',
    destructive: '#C4321F',
    destructiveForeground: '#FFFFFF',
    success: '#1E7F4F',
    warning: '#9A5B00',
    border: '#E2E4E9',
    input: '#D5D8DF',
    ring: app.colors.brand,
  },
  dark: {
    background: '#0E0F12',
    foreground: '#F3F4F6',
    card: '#16181C',
    cardForeground: '#F3F4F6',
    popover: '#16181C',
    popoverForeground: '#F3F4F6',
    primary: app.colors.brandDark,
    primaryForeground: '#0E0F12',
    secondary: '#22252B',
    secondaryForeground: '#F3F4F6',
    muted: '#22252B',
    mutedForeground: '#A3A8B3',
    accent: '#1E2A4D',
    accentForeground: '#DCE4FF',
    destructive: '#FF7A66',
    destructiveForeground: '#0E0F12',
    success: '#4CC38A',
    warning: '#F0B44C',
    border: '#2C2F36',
    input: '#363A42',
    ring: app.colors.brandDark,
  },
} as const;

/** Corner radius in px; Tailwind's rounded-lg/md/sm derive from it. */
export const radius = 12;

export type ColorName = keyof (typeof palette)['light'];
export type Scheme = keyof typeof palette;

/** "#2F5BEA" to "225 81% 55%", the HSL triplet format shadcn CSS variables use. */
export function hexToHslTriplet(hex: string): string {
  const v = parseInt(hex.replace('#', ''), 16);
  const r = ((v >> 16) & 255) / 255;
  const g = ((v >> 8) & 255) / 255;
  const b = (v & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return `${Math.round(h)} ${Math.round(s * 1000) / 10}% ${Math.round(l * 1000) / 10}%`;
}

const kebab = (name: string) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** CSS variable map for NativeWind `vars()`: --background, --primary-foreground, --radius, ... */
export function cssVars(scheme: Scheme): Record<string, string> {
  const out: Record<string, string> = { '--radius': `${radius}px` };
  for (const [name, value] of Object.entries(palette[scheme])) out[`--${kebab(name)}`] = hexToHslTriplet(value);
  return out;
}

/** Token names as Tailwind color keys with their CSS variable, e.g. primary.foreground. */
export function tailwindColors(): Record<string, string | Record<string, string>> {
  const colors: Record<string, string | Record<string, string>> = {};
  for (const name of Object.keys(palette.light)) {
    const key = kebab(name);
    const [base, sub] = key.split('-');
    const value = `hsl(var(--${key}))`;
    if (sub) colors[base] = { ...(colors[base] as Record<string, string>), [sub]: value };
    else colors[base] = { ...(colors[base] as Record<string, string>), DEFAULT: value };
  }
  return colors;
}
