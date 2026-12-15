// Dates, numbers and relative times via Intl (Hermes supports DateTimeFormat, NumberFormat,
// PluralRules and RelativeTimeFormat on iOS; verified on the simulator, see DECISIONS.md).
// Prices are never formatted here: they come preformatted from the store product.
import { formattingLocale } from './index';

export function formatDate(date: Date | number, options: Intl.DateTimeFormatOptions = { dateStyle: 'medium' }): string {
  return new Intl.DateTimeFormat(formattingLocale(), options).format(date);
}

export function formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(formattingLocale(), options).format(value);
}

export function formatRelative(date: Date | number, now: number = Date.now()): string {
  const diffSeconds = Math.round((+date - now) / 1000);
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ];
  const rtf = new Intl.RelativeTimeFormat(formattingLocale(), { numeric: 'auto' });
  for (const [unit, seconds] of units) {
    if (Math.abs(diffSeconds) >= seconds) return rtf.format(Math.round(diffSeconds / seconds), unit);
  }
  return rtf.format(diffSeconds, 'second');
}
