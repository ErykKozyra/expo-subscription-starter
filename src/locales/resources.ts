// Collects every src/locales/<language>.json at bundle time, so adding a language needs
// no import here. Jest maps this module to resources.node.ts (require.context is Metro-only).
import type { Json } from '@/lib/i18n/keys';

const context = require.context('./', false, /\.json$/);

export const resources: Record<string, Json> = Object.fromEntries(
  context.keys().map((file) => [file.replace(/^\.\//, '').replace(/\.json$/, ''), context(file) as Json]),
);
