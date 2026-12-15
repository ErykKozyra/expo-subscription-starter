import type { TableStore, Tables } from '@/db/tables';

import { BACKUP_SCHEMA_VERSION, BackupError, createBackup, parseBackup, type BackupData } from '../format';
import v1Fixture from './fixtures/backup-v1.json';

function memoryStore(initial: Tables): TableStore {
  let tables = structuredClone(initial);
  return { readAll: () => structuredClone(tables), replaceAll: (t) => (tables = structuredClone(t)) };
}

const data: BackupData = {
  tables: { items: [{ id: 'a', title: 'Ä 日本', created_at: 1700000000000, updated_at: 1700000001000 }] },
  preferences: { language: 'pl', theme: 'dark' },
  appState: { onboardingCompleted: true },
};

describe('backup format', () => {
  it('round-trips through JSON into another store', () => {
    const source = memoryStore(data.tables);
    const backup = createBackup({ appSlug: 'project-starter', appVersion: '1.0.0', data: { ...data, tables: source.readAll() } });
    const parsed = parseBackup(JSON.parse(JSON.stringify(backup)), 'project-starter');

    const target = memoryStore({ items: [{ id: 'old', title: 'gone', created_at: 1, updated_at: 1 }] });
    target.replaceAll(parsed.data.tables);
    expect(target.readAll()).toEqual(data.tables);
    expect(parsed.data.preferences).toEqual(data.preferences);
    expect(parsed.schemaVersion).toBe(BACKUP_SCHEMA_VERSION);
  });

  it('upgrades an old v1 backup', () => {
    const parsed = parseBackup(v1Fixture, 'project-starter');
    expect(parsed.schemaVersion).toBe(BACKUP_SCHEMA_VERSION);
    expect(parsed.data.tables.items[0]).toEqual({
      id: 'v1-item',
      title: 'From 2025',
      created_at: Date.parse('2025-03-01T10:00:00.000Z'),
      updated_at: Date.parse('2025-03-01T10:00:00.000Z'),
    });
  });

  it('rejects a backup from another app', () => {
    const backup = createBackup({ appSlug: 'other-app', appVersion: '1.0.0', data });
    expect(() => parseBackup(backup, 'project-starter')).toThrow(new BackupError('wrongApp'));
  });

  it('rejects a backup from a newer schema version', () => {
    const backup = { ...createBackup({ appSlug: 'project-starter', appVersion: '9.0.0', data }), schemaVersion: BACKUP_SCHEMA_VERSION + 1 };
    expect(() => parseBackup(backup, 'project-starter')).toThrow(new BackupError('newer'));
  });

  it.each([null, 'text', {}, { format: 'app-backup', schemaVersion: 1 }])('rejects invalid input %p', (raw) => {
    expect(() => parseBackup(raw, 'project-starter')).toThrow(new BackupError('invalid'));
  });
});
