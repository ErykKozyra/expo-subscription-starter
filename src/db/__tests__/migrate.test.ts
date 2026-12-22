import { backupsToPrune, pendingMigrations } from '../migrate';

jest.mock('../client', () => ({ db: {}, expoDb: {} }));
jest.mock('@/lib/errors/sentry', () => ({ reportError: jest.fn() }));
jest.mock('../migrations/migrations', () => ({ journal: { entries: [] }, migrations: {} }));


describe('pre-migration copies', () => {
  it('counts migrations newer than the last applied one', () => {
    const journal = { entries: [{ when: 1 }, { when: 2 }, { when: 3 }] };
    expect(pendingMigrations(journal, null)).toBe(3);
    expect(pendingMigrations(journal, 2)).toBe(1);
    expect(pendingMigrations(journal, 3)).toBe(0);
  });

  it('keeps the newest three copies', () => {
    const names = ['pre-migration-2026-01-01.db', 'pre-migration-2026-03-01.db', 'pre-migration-2026-02-01.db', 'pre-migration-2026-04-01.db', 'notes.txt'];
    expect(backupsToPrune(names)).toEqual(['pre-migration-2026-01-01.db']);
  });
});
