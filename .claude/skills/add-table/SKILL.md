---
name: add-table
description: Adds or changes a local SQLite table with Drizzle, generates the migration and keeps backup export and import working. Use when asked to add a table, a column or a migration.
---

1. Edit `src/db/schema.ts`. The `items` table is the example, shown on the home screen (`src/features/items/`); delete it and its migration in a real app.
2. Run `pnpm db:generate`. It writes the SQL file and updates `src/db/migrations/` (`migrations.js` and `meta/`). Keep all generated files. Never edit a migration that already shipped: add a new one.
3. Migrations run at startup in `src/db/migrate.ts`, after a copy of the database file (newest 3 kept). A failed migration shows `MigrationErrorScreen`, which still offers export.
4. Backup export reads every user table generically (`src/db/tables.ts`). If the shape of exported data changes, bump `BACKUP_SCHEMA_VERSION` in `src/features/backup/format.ts` and add an upgrader to `upgraders` (keep all of them). Test it with a fixture, like `src/features/backup/__tests__/fixtures/backup-v1.json`.
5. Device-local state does not belong in a table that gets exported. See "Backup serializer" in `docs/DECISIONS.md`.

Verify with `pnpm check`. If the screen uses the table, run the export and import E2E test: `pnpm e2e:build:ios`, then `pnpm exec e2e run tests/export-import.e2e.ts --target ios-en`.
