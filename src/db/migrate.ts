import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import { Directory, File, Paths } from 'expo-file-system';
import { useEffect, useState } from 'react';

import { reportError } from '@/lib/errors/sentry';

import { db, expoDb } from './client';
import migrations from './migrations/migrations';

const BACKUP_DIR = 'db-backups';
const KEEP_BACKUPS = 3;

type Journal = { entries: { when: number }[] };

/** Number of migrations in the bundle that the database has not applied yet. */
export function pendingMigrations(journal: Journal, lastAppliedAt: number | null): number {
  return journal.entries.filter((e) => lastAppliedAt === null || e.when > lastAppliedAt).length;
}

function lastAppliedAt(): number | null | 'fresh' {
  const table = expoDb.getFirstSync<{ name: string }>("SELECT name FROM sqlite_master WHERE type='table' AND name='__drizzle_migrations'");
  if (!table) return 'fresh';
  const row = expoDb.getFirstSync<{ created_at: number }>('SELECT created_at FROM __drizzle_migrations ORDER BY created_at DESC LIMIT 1');
  return row ? Number(row.created_at) : null;
}

/** Oldest-first list of pre-migration copies to delete so only the newest `keep` remain. */
export function backupsToPrune(names: string[], keep = KEEP_BACKUPS): string[] {
  const sorted = names.filter((n) => n.startsWith('pre-migration-') && n.endsWith('.db')).sort();
  return sorted.slice(0, Math.max(0, sorted.length - keep));
}

/** Copies the database to <documents>/db-backups/pre-migration-<timestamp>.db and keeps the last 3. */
export function backupDatabase(): File {
  const dir = new Directory(Paths.document, BACKUP_DIR);
  if (!dir.exists) dir.create({ intermediates: true });
  const target = new File(dir, `pre-migration-${new Date().toISOString().replace(/[:.]/g, '-')}.db`);
  // VACUUM INTO writes a consistent copy, including pages still in the WAL file.
  const path = decodeURI(target.uri.replace(/^file:\/\//, ''));
  expoDb.execSync(`VACUUM INTO '${path.replace(/'/g, "''")}'`);
  const names = dir.list().filter((e): e is File => e instanceof File).map((f) => f.name);
  for (const name of backupsToPrune(names)) new File(dir, name).delete();
  return target;
}

export async function runMigrations(): Promise<void> {
  const applied = lastAppliedAt();
  // A fresh database holds no user data, so there is nothing to copy.
  if (applied !== 'fresh' && pendingMigrations(migrations.journal, applied) > 0) backupDatabase();
  await migrate(db, migrations);
}

export type MigrationState = { status: 'pending' } | { status: 'ready' } | { status: 'error'; error: Error };

export function useDatabaseMigrations(): MigrationState & { retry: () => void } {
  const [state, setState] = useState<MigrationState>({ status: 'pending' });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    runMigrations()
      .then(() => setState({ status: 'ready' }))
      .catch((error: unknown) => {
        reportError(error);
        setState({ status: 'error', error: error instanceof Error ? error : new Error(String(error)) });
      });
  }, [attempt]);
  const retry = () => {
    setState({ status: 'pending' });
    setAttempt((a) => a + 1);
  };
  return { ...state, retry };
}
