// Cloud backup: the same JSON export as the share-sheet backup, in a private Storage bucket per user
// (`backups/<user id>/backup-<timestamp>.json`, protected by the RLS policies in supabase/migrations).
// No real-time sync: the user backs up and restores on demand.
import { buildBackup } from '@/features/backup/backup';
import { BackupError, parseBackup, type Backup } from '@/features/backup/format';
import { app } from '@/config/app';

import { getSupabase } from './supabase';

export const BACKUP_BUCKET = 'backups';
const KEEP = 5;
const NAME = /^backup-.+\.json$/;

/** `<user id>/backup-2026-11-28T10-00-00-000Z.json`: sortable by name and safe in an object key. */
export function backupPath(userId: string, now = new Date()): string {
  return `${userId}/backup-${now.toISOString().replace(/[:.]/g, '-')}.json`;
}

/** Backup file names, newest first. */
export function sortBackups(names: string[]): string[] {
  return names.filter((n) => NAME.test(n)).sort().reverse();
}

function client() {
  const supabase = getSupabase();
  if (!supabase) throw new Error('Cloud backup needs features.auth and the Supabase keys.');
  return supabase;
}

async function userId(): Promise<string> {
  const { data, error } = await client().auth.getUser();
  if (error || !data.user) throw new Error('Not signed in.');
  return data.user.id;
}

/** Uploads a new backup and prunes all but the newest few. */
export async function backupToCloud(): Promise<void> {
  const supabase = client();
  const id = await userId();
  const body = JSON.stringify(buildBackup());
  const { error } = await supabase.storage.from(BACKUP_BUCKET).upload(backupPath(id), body, { contentType: 'application/json', upsert: false });
  if (error) throw error;
  const { data } = await supabase.storage.from(BACKUP_BUCKET).list(id, { limit: 100, sortBy: { column: 'name', order: 'desc' } });
  const old = sortBackups((data ?? []).map((f) => f.name)).slice(KEEP);
  if (old.length) await supabase.storage.from(BACKUP_BUCKET).remove(old.map((n) => `${id}/${n}`));
}

/** The newest cloud backup, validated and upgraded like an imported file; null when there is none. Throws BackupError when invalid. */
export async function loadLatestCloudBackup(): Promise<Backup | null> {
  const supabase = client();
  const id = await userId();
  const { data: files, error } = await supabase.storage.from(BACKUP_BUCKET).list(id, { limit: 100, sortBy: { column: 'name', order: 'desc' } });
  if (error) throw error;
  const latest = sortBackups((files ?? []).map((f) => f.name))[0];
  if (!latest) return null;
  const { data, error: downloadError } = await supabase.storage.from(BACKUP_BUCKET).download(`${id}/${latest}`);
  if (downloadError || !data) throw downloadError ?? new Error('Download failed.');
  let raw: unknown;
  try {
    raw = JSON.parse(await new Response(data).text());
  } catch {
    throw new BackupError('invalid');
  }
  return parseBackup(raw, app.slug);
}
