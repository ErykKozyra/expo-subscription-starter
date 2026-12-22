// Single source of app identity. Plain data only: no imports from react-native or Expo,
// because app.config.ts, scripts/*, e2e.config.ts and the app all import this file.

export const languages = {
  en: { storeLocales: ['en-US', 'en-GB', 'en-AU', 'en-CA'], nativeName: 'English' },
  de: { storeLocales: ['de-DE'], nativeName: 'Deutsch' },
  fr: { storeLocales: ['fr-FR', 'fr-CA'], nativeName: 'Français' },
  es: { storeLocales: ['es-ES', 'es-MX'], nativeName: 'Español' },
  it: { storeLocales: ['it'], nativeName: 'Italiano' },
  'pt-BR': { storeLocales: ['pt-BR'], nativeName: 'Português (Brasil)' },
  nl: { storeLocales: ['nl-NL'], nativeName: 'Nederlands' },
  pl: { storeLocales: ['pl'], nativeName: 'Polski' },
} as const;

export type Language = keyof typeof languages;
export const sourceLanguage: Language = 'en';
export const languageCodes = Object.keys(languages) as Language[];

export const features = {
  // hard: no app without a purchase. soft: closable paywall once after onboarding. feature: no paywall at launch, Pro is
  // sold from locked features and Settings. off: nothing is sold, everything is unlocked.
  paywallMode: 'soft' as 'hard' | 'soft' | 'feature' | 'off',
  // code: the paywall in src/features/paywall/CustomPaywall.tsx, the same one the E2E tests check. revenuecat: the one
  // designed in the RevenueCat dashboard (A/B tests, changes without a release), which no test here can see.
  paywallUi: 'code' as 'code' | 'revenuecat',
  localNotifications: true,
  trialReminder: true,
  auth: false, // Supabase auth + cloud backup + account deletion
  remotePush: false, // requires auth
  analytics: true,
  crashReporting: true,
  lifetimePurchase: false,
} as const;

export type Features = typeof features;

type PerLanguage<T> = T | ({ default: T } & Partial<Record<Language, T>>);

/** `pnpm legal:build` writes legal-site/<slug>/<language>/<page>/. Deploy the contents of legal-site/ at the host root, so <host>/<slug>/<language>/<page>/ resolves. */
const slug = 'project-starter';
const legalBase = `https://example.com/${slug}`;
const legalPages = (page: string): PerLanguage<string> => ({
  default: `${legalBase}/en/${page}/`,
  ...(Object.fromEntries(Object.keys(languages).map((code) => [code, `${legalBase}/${code}/${page}/`])) as Record<Language, string>),
});

export const app = {
  displayName: 'Project Starter' as PerLanguage<string>,
  slug,
  scheme: 'projectstarter',
  iosBundleId: 'com.example.projectstarter',
  androidPackage: 'com.example.projectstarter',
  marketingVersion: '1.0.0',
  appStoreId: '', // numeric Apple id, set after creating the app in App Store Connect
  easProjectId: '', // set by `eas init`
  appleTeamId: '', // Apple Developer team id (10 characters). Pins signing to one team; empty leaves the choice to Xcode and EAS
  expoOwner: '', // Expo account or organization that owns the EAS project; empty uses the logged-in account
  supportEmail: 'support@example.com',
  supportsTablet: false,
  // Info.plist permission texts per language, for example
  // NSPhotoLibraryUsageDescription: { default: 'Pick a photo for your note.', de: '...', ... }. iOS shows them in the
  // language of the app. The config check fails when a shipped language is missing.
  permissionTexts: {} as Record<string, { default: string } & Partial<Record<Language, string>>>,
  colors: {
    brand: '#2F5BEA',
    brandDark: '#7C9BFF',
    splashBackground: '#2F5BEA',
  },
  purchases: {
    entitlementId: 'pro',
    placements: {
      onboarding: 'onboarding',
      settings_upgrade: 'settings_upgrade',
      feature_gate: 'feature_gate',
    },
  },
  review: {
    minCoreActions: 3,
    minDaysBetweenRequests: 14,
  },
  privacy: {
    // optIn asks once before anything is sent and is the mode that fits EU law (docs/LEGAL.md, "Consent modes").
    consentMode: 'optIn' as 'none' | 'optOut' | 'optIn',
    analyticsDefault: true,
    crashReportsDefault: true,
  },
  sentry: {
    tracesSampleRate: 0,
  },
  legal: {
    termsUrl: 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/' as PerLanguage<string>,
    privacyUrl: legalPages('privacy'),
    businessInfoUrl: legalPages('business-info'),
    supportUrl: legalPages('support'),
    marketingUrl: legalBase + '/' as PerLanguage<string>,
    accountDeletionUrl: legalPages('account-deletion'),
    businessInfo: {
      // TEMPLATE: replace with the real trader details before the first release (see docs/SETUP.md and docs/LEGAL.md).
      name: 'Business Name', // a sole trader's full name; France also wants "EI" (entrepreneur individuel) after it
      address: ['Street 1', '00-000 City', 'Poland'],
      email: 'support@example.com',
      vatId: 'PL0000000000', // VAT ID, or your tax number if you have none (NIP, NIF); empty hides the line
      // Optional: an empty value hides the line on the legal pages. Which countries ask for which field: docs/LEGAL.md.
      legalForm: '', // a company's legal form: "GmbH", "sp. z o.o.", "SAS"
      representedBy: '', // a company's legal representatives (managing directors, board)
      register: '', // register and number: "Amtsgericht Berlin, HRB 123456", "KRS 0000123456", "KvK 12345678"
      phone: '', // France and the Netherlands ask for one; elsewhere a second quick contact next to the email
      supervisoryAuthority: '', // only for an activity that needs an official licence: the authority and its address
      websiteHost: '', // name, address and phone of the host of the legal pages (France asks for it)
      representative: '', // EU or UK representative (GDPR Art. 27) if your business is outside the EU or the UK
      dataProtectionOfficer: '', // contact of your data protection officer, if you appointed one
    },
  },
};

export type AppConfig = typeof app;

export function resolvePerLanguage<T>(value: PerLanguage<T>, language: Language): T {
  if (value !== null && typeof value === 'object' && 'default' in (value as object)) {
    const map = value as { default: T } & Partial<Record<Language, T>>;
    return map[language] ?? map.default;
  }
  return value as T;
}

const variantSuffix = { development: ' (Dev)', preview: ' (Preview)', production: '' } as const;

/** Home screen name for a build variant: "<Name> (Dev)", "<Name> (Preview)" or "<Name>". */
export function variantDisplayName(variant: keyof typeof variantSuffix, language: Language): string {
  return resolvePerLanguage(app.displayName, language) + variantSuffix[variant];
}
