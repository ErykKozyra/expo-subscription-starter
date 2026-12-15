// Backup file format and the upgrade chain. Pure functions, no IO, so they are unit-tested
// directly and reused by the cloud backup in the auth module.
import type { Tables } from '@/db/tables';

export const BACKUP_FORMAT = 'app-backup';
/** Bump when the shape of `data` changes, and add an upgrader from the previous version. */
export const BACKUP_SCHEMA_VERSION = 2;

export type BackupData = {
  tables: Tables;
  preferences: Record<string, unknown>;
  appState: Record<string, unknown>;
};

export type Backup = {
  format: typeof BACKUP_FORMAT;
  schemaVersion: number;
  appSlug: string;
  exportedAt: string;
  appVersion: string;
  data: BackupData;
};

export type BackupErrorCode = 'invalid' | 'wrongApp' | 'newer';

export class BackupError extends Error {
  constructor(public code: BackupErrorCode) {
    super(`Backup rejected: ${code}`);
    this.name = 'BackupError';
  }
}

type Upgrader = (data: BackupData) => BackupData;

/**
 * upgraders[n] turns version n data into version n + 1. Keep every upgrader forever so old
 * backups stay importable.
 */
export const upgraders: Record<number, Upgrader> = {
  // v1 stored items with an ISO `created_at` string and no `updated_at`.
  1: (data) => ({
    ...data,
    tables: {
      ...data.tables,
      items: (data.tables.items ?? []).map((row) => {
        const createdAt = typeof row.created_at === 'string' ? Date.parse(row.created_at) : Number(row.created_at);
        return { ...row, created_at: createdAt, updated_at: row.updated_at ?? createdAt };
      }),
    },
  }),
};

export function upgradeBackup(backup: Backup, target = BACKUP_SCHEMA_VERSION): Backup {
  let { data, schemaVersion } = backup;
  while (schemaVersion < target) {
    const upgrade = upgraders[schemaVersion];
    if (!upgrade) throw new Error(`No backup upgrader from version ${schemaVersion}`);
    data = upgrade(data);
    schemaVersion++;
  }
  return { ...backup, data, schemaVersion };
}

export function createBackup(input: { appSlug: string; appVersion: string; data: BackupData; now?: Date }): Backup {
  return {
    format: BACKUP_FORMAT,
    schemaVersion: BACKUP_SCHEMA_VERSION,
    appSlug: input.appSlug,
    exportedAt: (input.now ?? new Date()).toISOString(),
    appVersion: input.appVersion,
    data: input.data,
  };
}

/** Validates a parsed file and upgrades it to the current schema version. */
export function parseBackup(raw: unknown, appSlug: string): Backup {
  if (!raw || typeof raw !== 'object') throw new BackupError('invalid');
  const b = raw as Partial<Backup>;
  if (b.format !== BACKUP_FORMAT || typeof b.schemaVersion !== 'number' || !b.data || typeof b.data !== 'object') {
    throw new BackupError('invalid');
  }
  if (typeof b.data.tables !== 'object' || b.data.tables === null) throw new BackupError('invalid');
  if (b.appSlug !== appSlug) throw new BackupError('wrongApp');
  if (b.schemaVersion > BACKUP_SCHEMA_VERSION) throw new BackupError('newer');
  const data = { tables: b.data.tables, preferences: b.data.preferences ?? {}, appState: b.data.appState ?? {} };
  return upgradeBackup({ ...(b as Backup), data });
}
