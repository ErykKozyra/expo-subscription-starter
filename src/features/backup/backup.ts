import * as Application from 'expo-application';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { app, languages } from '@/config/app';
import { IS_E2E } from '@/config/env';
import { expoDb } from '@/db/client';
import { sqliteTableStore } from '@/db/tables';
import { analytics } from '@/lib/analytics';
import { setLanguage } from '@/lib/i18n';
import { defaultAppState, useAppState, type AppState } from '@/lib/storage/app-state';
import { defaultPreferences, usePreferences, type PreferencesState } from '@/lib/storage/preferences';

import { createBackup, parseBackup, type Backup, type BackupData } from './format';
import { restoreState } from './restore';

// Device-local state that must not travel between devices.
const LOCAL_ONLY: (keyof AppState)[] = ['proOverride', 'pseudoLocale', 'firstLaunchAt', 'lastReviewRequestAt'];

function pick<T extends object>(state: T, defaults: T): Record<string, unknown> {
  return Object.fromEntries(Object.keys(defaults).map((k) => [k, state[k as keyof T]]));
}

export function collectBackupData(): BackupData {
  const appState = pick(useAppState.getState(), defaultAppState);
  for (const key of LOCAL_ONLY) delete appState[key];
  const preferences = pick(usePreferences.getState(), defaultPreferences);
  delete preferences.pushEnabled; // a push token belongs to one device
  return {
    tables: sqliteTableStore(expoDb).readAll(),
    preferences,
    appState,
  };
}

export function buildBackup(): Backup {
  return createBackup({ appSlug: app.slug, appVersion: Application.nativeApplicationVersion ?? app.marketingVersion, data: collectBackupData() });
}

const EXPORT_PREFIX = `${app.slug}-backup-`;

/** Writes the backup to a temporary file and opens the share sheet. */
export async function exportBackup(): Promise<void> {
  const date = new Date().toISOString().slice(0, 10);
  // E2E builds keep the file in Documents so the "Import last export" debug action can read it back.
  const file = new File(IS_E2E ? Paths.document : Paths.cache, `${EXPORT_PREFIX}${date}.json`);
  if (file.exists) file.delete();
  file.create();
  await file.write(JSON.stringify(buildBackup(), null, 2));
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', UTI: 'public.json', dialogTitle: file.name });
  analytics.track('export_completed');
}

/** Lets the user pick a backup file. Returns null when cancelled; throws BackupError when invalid. */
export async function pickBackup(): Promise<Backup | null> {
  const result = await DocumentPicker.getDocumentAsync({ type: ['application/json', 'public.json', 'text/plain'], copyToCacheDirectory: true });
  if (result.canceled) return null;
  return readBackupFile(new File(result.assets[0].uri));
}

/** E2E only: the newest export in Documents, read through the same validation as a picked file. */
export async function lastExportBackup(): Promise<Backup | null> {
  const exports = Paths.document
    .list()
    .filter((entry): entry is File => entry instanceof File && entry.name.startsWith(EXPORT_PREFIX))
    .sort((a, b) => a.name.localeCompare(b.name));
  const last = exports.at(-1);
  return last ? readBackupFile(last) : null;
}

async function readBackupFile(file: File): Promise<Backup> {
  const text = await file.text();
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    raw = null;
  }
  return parseBackup(raw, app.slug);
}

/** Consent and the push flag describe this device and this user's choices: a backup never changes them. */
const KEEP_PREFERENCES: (keyof PreferencesState)[] = ['analyticsEnabled', 'crashReportsEnabled', 'consentAnswered', 'pushEnabled'];

/** Replaces all local data with the backup. Preferences and app state take only known keys (see restore.ts). */
export async function applyBackup(backup: Backup): Promise<void> {
  sqliteTableStore(expoDb).replaceAll(backup.data.tables);
  const restored = restoreState(usePreferences.getState(), backup.data.preferences, defaultPreferences, KEEP_PREFERENCES);
  if (restored.language !== 'system' && !(restored.language in languages)) restored.language = 'system'; // a language this app no longer ships
  usePreferences.getState().set(restored);
  useAppState.getState().set(restoreState(useAppState.getState(), backup.data.appState, defaultAppState, LOCAL_ONLY));
  await setLanguage(restored.language);
  analytics.track('import_completed');
}
