import { backupPath, sortBackups } from '../cloud-backup';

jest.mock('../supabase', () => ({ getSupabase: () => null }));
jest.mock('@/features/backup/backup', () => ({ buildBackup: jest.fn() }));

describe('cloud backup names', () => {
  it('builds a sortable, key-safe path under the user id', () => {
    expect(backupPath('u1', new Date('2026-11-28T10:00:00.123Z'))).toBe('u1/backup-2026-11-28T10-00-00-123Z.json');
  });

  it('lists only backup files, newest first', () => {
    const names = ['backup-2026-11-01T00-00-00-000Z.json', '.emptyFolderPlaceholder', 'backup-2026-11-28T10-00-00-123Z.json', 'notes.txt', 'backup-2026-11-15T00-00-00-000Z.json'];
    expect(sortBackups(names)).toEqual(['backup-2026-11-28T10-00-00-123Z.json', 'backup-2026-11-15T00-00-00-000Z.json', 'backup-2026-11-01T00-00-00-000Z.json']);
  });
});
