import 'tsx/cjs'; // lets app.config.ts import the plain-TS config in src/config
import fs from 'node:fs';
import path from 'node:path';

import type { ConfigContext, ExpoConfig } from 'expo/config';

import { app, features, languageCodes, resolvePerLanguage, variantDisplayName, type Language } from './src/config/app';
import { readBuildEnv } from './src/config/env';
import { validateConfig } from './src/config/validate';
import { privacyManifests } from './src/config/privacy-manifest';

const root = __dirname;
const listNames = (dir: string, ext?: string) =>
  fs.existsSync(path.join(root, dir))
    ? fs
        .readdirSync(path.join(root, dir), { withFileTypes: true })
        .filter((d) => (ext ? d.isFile() && d.name.endsWith(ext) : d.isDirectory()))
        .map((d) => (ext ? d.name.slice(0, -ext.length) : d.name))
    : [];

export default ({ config }: ConfigContext): ExpoConfig => {
  const build = readBuildEnv();
  if (build.e2e && build.variant === 'production') {
    throw new Error('EXPO_PUBLIC_E2E=1 must never be combined with APP_VARIANT=production.');
  }
  validateConfig({ localeFiles: listNames('src/locales', '.json'), storeFolders: listNames('store') });

  const suffix = build.variant === 'production' ? '' : `.${build.variant === 'development' ? 'dev' : 'preview'}`;
  const scheme = build.variant === 'production' ? app.scheme : `${app.scheme}-${build.variant === 'development' ? 'dev' : 'preview'}`;

  const permissionTexts = (lang: Language) => Object.fromEntries(Object.entries(app.permissionTexts).map(([key, text]) => [key, resolvePerLanguage(text, lang)]));
  // Home screen name and permission texts per language, generated from `languages`, `app.displayName` and `app.permissionTexts`.
  const locales = Object.fromEntries(
    languageCodes.map((lang: Language) => [lang, { ios: { CFBundleDisplayName: variantDisplayName(build.variant, lang), ...permissionTexts(lang) } }]),
  );

  const plugins: ExpoConfig['plugins'] = [
    'expo-router',
    [
      'expo-splash-screen',
      {
        backgroundColor: app.colors.splashBackground,
        image: './assets/images/splash-icon.png',
        imageWidth: 120,
      },
    ],
    'expo-sqlite',
    'expo-secure-store',
    'expo-status-bar',
    'expo-sharing',
    ['expo-localization', { supportedLocales: { ios: languageCodes, android: languageCodes } }],
    // Local notifications are core. The APNs entitlement exists only when remote push is on.
    ['expo-notifications', { enableRemoteNotifications: features.remotePush, color: app.colors.brand }],
    [
      '@sentry/react-native/expo',
      {
        organization: build.sentryOrg || undefined,
        project: build.sentryProject || undefined,
        // Sentry is optional: without an org and project a Release build skips the source map upload instead of failing.
        // Not tied to SENTRY_AUTH_TOKEN: the plugin options are part of the fingerprint (runtimeVersion), and a secret
        // that only EAS can read would give `eas update` another runtime version than the build.
        disableAutoUpload: !(build.sentryOrg && build.sentryProject),
      },
    ],
  ];
  if (features.auth) plugins.push('expo-apple-authentication');
  else plugins.push('./plugins/without-apple-sign-in'); // see the plugin file for why

  return {
    ...config,
    name: variantDisplayName(build.variant, 'en'),
    slug: app.slug,
    version: app.marketingVersion,
    scheme,
    orientation: 'portrait',
    userInterfaceStyle: 'automatic',
    platforms: ['ios', 'android'],
    icon: './assets/images/icon.png',
    locales,
    ios: {
      bundleIdentifier: `${app.iosBundleId}${suffix}`,
      ...(app.appleTeamId ? { appleTeamId: app.appleTeamId } : {}),
      supportsTablet: app.supportsTablet,
      icon: {
        light: './assets/images/icon.png',
        dark: './assets/images/icon-dark.png',
        tinted: './assets/images/icon-tinted.png',
      },
      usesAppleSignIn: features.auth,
      // src/lib/age: the age range that iOS knows, where a law asks for it.
      entitlements: { 'com.apple.developer.declared-age-range': true },
      infoPlist: {
        ...permissionTexts('en'),
        CFBundleAllowMixedLocalizations: true,
        ITSAppUsesNonExemptEncryption: false,
      },
      privacyManifests,
    },
    android: {
      package: `${app.androidPackage}${suffix}`,
      adaptiveIcon: {
        backgroundColor: app.colors.brand,
        foregroundImage: './assets/images/android-icon-foreground.png',
        monochromeImage: './assets/images/android-icon-monochrome.png',
      },
      predictiveBackGestureEnabled: false,
      // Inexact local notifications only: exact alarms need a Play policy exemption.
      blockedPermissions: ['android.permission.SCHEDULE_EXACT_ALARM', 'android.permission.USE_EXACT_ALARM'],
    },
    ...(app.expoOwner ? { owner: app.expoOwner } : {}),
    plugins,
    runtimeVersion: { policy: 'fingerprint' },
    // Only point at EAS Update once `eas init` has written a project id, so the starter builds before that.
    ...(app.easProjectId ? { updates: { url: `https://u.expo.dev/${app.easProjectId}` } } : {}),
    experiments: { typedRoutes: true, reactCompiler: true },
    extra: {
      variant: build.variant,
      ...(app.easProjectId ? { eas: { projectId: app.easProjectId } } : {}),
    },
  };
};
