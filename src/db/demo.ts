// EXPO_PUBLIC_DEMO_DATA=1 (screenshot builds): realistic items in the language of the app, so store screenshots
// look lived in. Only seeds an empty table. Replace the items with your app's own data.
import * as Crypto from 'expo-crypto';

import { i18n } from '@/lib/i18n';

import { db } from './client';
import { items } from './schema';

export async function seedDemoData(): Promise<void> {
  if ((await db.select().from(items).limit(1)).length > 0) return;
  const now = Date.now();
  const rows = [1, 2, 3, 4, 5].map((n) => ({
    id: Crypto.randomUUID(),
    title: i18n.t(`demo.item${n}` as 'demo.item1'),
    createdAt: new Date(now - n * 3_600_000),
    updatedAt: new Date(now - n * 3_600_000),
  }));
  await db.insert(items).values(rows);
}
