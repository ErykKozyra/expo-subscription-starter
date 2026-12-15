// The only file that reads process.env. EXPO_PUBLIC_* values must be read with static
// `process.env.EXPO_PUBLIC_X` expressions so Metro can inline them into the bundle.
// No react-native imports: app.config.ts imports this file in Node.

export type AppVariant = 'development' | 'preview' | 'production';

function clean(value: string | undefined): string {
  return (value ?? '').trim();
}

function check(name: string, value: string, valid: (v: string) => boolean): string {
  if (!value) return '';
  if (valid(value)) return value;
  console.warn(`[env] ${name} looks invalid and is ignored.`);
  return '';
}

const raw = {
  revenueCatIosKey: clean(process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY),
  revenueCatAndroidKey: clean(process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY),
  sentryDsn: clean(process.env.EXPO_PUBLIC_SENTRY_DSN),
  telemetryDeckAppId: clean(process.env.EXPO_PUBLIC_TELEMETRYDECK_APP_ID),
  telemetryDeckNamespace: clean(process.env.EXPO_PUBLIC_TELEMETRYDECK_NAMESPACE),
  supabaseUrl: clean(process.env.EXPO_PUBLIC_SUPABASE_URL),
  supabasePublishableKey: clean(process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY),
  e2e: clean(process.env.EXPO_PUBLIC_E2E),
  demoData: clean(process.env.EXPO_PUBLIC_DEMO_DATA),
};

const rcKey = (prefix: string) => (v: string) => v.startsWith(prefix) || v.startsWith('test_');

export const env = {
  revenueCatIosKey: check('EXPO_PUBLIC_REVENUECAT_IOS_KEY', raw.revenueCatIosKey, rcKey('appl_')),
  revenueCatAndroidKey: check('EXPO_PUBLIC_REVENUECAT_ANDROID_KEY', raw.revenueCatAndroidKey, rcKey('goog_')),
  sentryDsn: check('EXPO_PUBLIC_SENTRY_DSN', raw.sentryDsn, (v) => /^https:\/\/[^@\s]+@[^/\s]+\/\d+$/.test(v)),
  telemetryDeckAppId: check('EXPO_PUBLIC_TELEMETRYDECK_APP_ID', raw.telemetryDeckAppId, (v) => /^[0-9A-Fa-f-]{20,}$/.test(v)),
  telemetryDeckNamespace: check('EXPO_PUBLIC_TELEMETRYDECK_NAMESPACE', raw.telemetryDeckNamespace, (v) => /^[A-Za-z0-9._-]+$/.test(v) && v !== 'w'),
  supabaseUrl: check('EXPO_PUBLIC_SUPABASE_URL', raw.supabaseUrl, (v) => /^https?:\/\/\S+$/.test(v)),
  supabasePublishableKey: check('EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY', raw.supabasePublishableKey, (v) => v.startsWith('sb_publishable_')),
};

export const IS_E2E = raw.e2e === '1';
export const IS_DEMO_DATA = raw.demoData === '1';

export const isConfigured = {
  revenueCat: Boolean(env.revenueCatIosKey || env.revenueCatAndroidKey),
  sentry: Boolean(env.sentryDsn),
  telemetryDeck: Boolean(env.telemetryDeckAppId && env.telemetryDeckNamespace),
  supabase: Boolean(env.supabaseUrl && env.supabasePublishableKey),
};

// Build-time only values, read by app.config.ts in Node. Never EXPO_PUBLIC_.
export function readBuildEnv() {
  const variant = clean(process.env.APP_VARIANT) || 'development';
  if (variant !== 'development' && variant !== 'preview' && variant !== 'production') {
    throw new Error(`APP_VARIANT must be development, preview or production, got "${variant}".`);
  }
  return {
    variant: variant as AppVariant,
    e2e: IS_E2E,
    sentryOrg: clean(process.env.SENTRY_ORG),
    sentryProject: clean(process.env.SENTRY_PROJECT),
  };
}

declare const __DEV__: boolean | undefined;

/** Debug screen and pro override. Release builds have __DEV__ false, and app.config.ts forbids E2E in production. */
export const DEBUG_TOOLS = (typeof __DEV__ !== 'undefined' && __DEV__ === true) || IS_E2E;
