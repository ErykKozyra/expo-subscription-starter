import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

// Example table of the example home screen (src/features/items) and the debug screen. Delete it (and its migration) in a real app.
// updatedAt exists so a future sync has something to compare.
export const items = sqliteTable('items', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
});

export type Item = typeof items.$inferSelect;
