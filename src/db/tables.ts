import type { SQLiteDatabase } from 'expo-sqlite';

export type Row = Record<string, unknown>;
export type Tables = Record<string, Row[]>;

/** Port used by the backup serializer, so it works with any store (and with a fake in tests). */
export type TableStore = {
  readAll(): Tables;
  replaceAll(tables: Tables): void;
};

const quote = (name: string) => `"${name.replace(/"/g, '""')}"`;

function userTables(db: SQLiteDatabase): string[] {
  return db
    .getAllSync<{ name: string }>(
      "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '__drizzle%' ORDER BY name",
    )
    .map((r) => r.name);
}

/** Reads every user table generically, so export works even if a migration failed half way. */
export function sqliteTableStore(db: SQLiteDatabase): TableStore {
  return {
    readAll() {
      return Object.fromEntries(userTables(db).map((t) => [t, db.getAllSync<Row>(`SELECT * FROM ${quote(t)}`)]));
    },
    replaceAll(tables) {
      const existing = userTables(db);
      db.withTransactionSync(() => {
        // WHERE 1 turns off SQLite's truncate optimization, which skips the update hook that live queries listen to.
        for (const table of existing) db.runSync(`DELETE FROM ${quote(table)} WHERE 1`);
        for (const [table, rows] of Object.entries(tables)) {
          if (!existing.includes(table)) continue;
          const columns = db.getAllSync<{ name: string }>(`PRAGMA table_info(${quote(table)})`).map((c) => c.name);
          for (const row of rows) {
            const keys = Object.keys(row).filter((k) => columns.includes(k));
            if (!keys.length) continue;
            db.runSync(
              `INSERT INTO ${quote(table)} (${keys.map(quote).join(', ')}) VALUES (${keys.map(() => '?').join(', ')})`,
              keys.map((k) => row[k] as string | number | null),
            );
          }
        }
      });
    },
  };
}
