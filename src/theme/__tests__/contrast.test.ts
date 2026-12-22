import { palette, type ColorName, type Scheme } from '../tokens';

// Every app changes the colors, so this checks that text stays readable: WCAG 2.2 AA asks for 4.5:1.
const luminance = (hex: string) => {
  const v = parseInt(hex.replace('#', ''), 16);
  const [r, g, b] = [(v >> 16) & 255, (v >> 8) & 255, v & 255].map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const pairs: [text: ColorName, surface: ColorName][] = [
  ['foreground', 'background'],
  ['foreground', 'muted'],
  ['mutedForeground', 'background'],
  ['mutedForeground', 'card'],
  ['mutedForeground', 'muted'],
  ['cardForeground', 'card'],
  ['popoverForeground', 'popover'],
  ['primary', 'background'],
  ['primary', 'card'],
  ['primaryForeground', 'primary'],
  ['secondaryForeground', 'secondary'],
  ['accentForeground', 'accent'],
  ['destructive', 'background'],
  ['destructiveForeground', 'destructive'],
  ['success', 'background'],
  ['warning', 'background'],
];

describe.each(['light', 'dark'] as Scheme[])('%s palette', (scheme) => {
  it.each(pairs)('%s is readable on %s', (text, surface) => {
    expect(contrast(palette[scheme][text], palette[scheme][surface])).toBeGreaterThanOrEqual(4.5);
  });
});
