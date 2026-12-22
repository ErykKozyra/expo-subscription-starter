// Worked example: one path from the database to the paywall (live query, add, delete, free limit, ProLock). A real app
// deletes this folder, the `items` strings in src/locales and tests/pro-gate.e2e.ts, and keeps the testIDs home-screen,
// home-settings and home-badge-* on its own home screen, because the other E2E tests use them.
import { desc, eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import * as Crypto from 'expo-crypto';
import { router } from 'expo-router';
import { ListPlus, Plus, Settings, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, FlatList, View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { features } from '@/config/app';
import { db } from '@/db/client';
import { items, type Item } from '@/db/schema';
import { ProLock } from '@/features/access/ProLock';
import { usePro } from '@/features/access/pro';
import { completeCoreAction } from '@/lib/review';

import { canAddItem, FREE_ITEMS } from './limit';

export function ItemsScreen() {
  const { t } = useTranslation();
  const isPro = usePro();
  const [title, setTitle] = useState('');
  const { data, error, updatedAt } = useLiveQuery(db.select().from(items).orderBy(desc(items.createdAt)));
  if (error) throw error; // the root error boundary reports it and offers another try
  const loaded = updatedAt !== undefined;

  /** A write can fail (a full disk): say so and keep what the user typed. */
  const write = (query: { run: () => unknown }): boolean => {
    try {
      query.run();
      return true;
    } catch {
      Alert.alert(t('common.errorGeneric'));
      return false;
    }
  };

  const add = () => {
    const text = title.trim();
    if (!text) return;
    const now = new Date();
    if (!write(db.insert(items).values({ id: Crypto.randomUUID(), title: text, createdAt: now, updatedAt: now }))) return;
    setTitle('');
    void completeCoreAction();
  };

  const confirmDelete = (item: Item) =>
    Alert.alert(t('items.deleteTitle'), item.title, [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('items.delete'), style: 'destructive', onPress: () => void write(db.delete(items).where(eq(items.id, item.id))) },
    ]);

  const header = (
    <View className="gap-5 pb-1">
      <View className="gap-1">
        <View className="flex-row items-start gap-2">
          <View className="min-h-11 flex-1 flex-row flex-wrap items-center gap-x-3 gap-y-1">
            <Text variant="h2" className="shrink border-b-0 pb-0" testID="home-title">
              {t('home.title')}
            </Text>
            {features.paywallMode === 'off' ? null : (
              <Badge testID={isPro ? 'home-badge-pro' : 'home-badge-free'} variant={isPro ? 'default' : 'secondary'}>
                <Text maxFontSizeMultiplier={1.5}>{isPro ? t('home.badgePro') : t('home.badgeFree')}</Text>
              </Badge>
            )}
          </View>
          <Button testID="home-settings" variant="ghost" size="icon" className="-me-2.5" accessibilityLabel={t('home.openSettings')} onPress={() => router.push('/settings')}>
            <Icon as={Settings} size={24} />
          </Button>
        </View>
        <Text className="text-muted-foreground">{t('home.subtitle')}</Text>
      </View>

      {!loaded ? null : canAddItem(data.length, isPro) ? (
        <View className="gap-2">
          <View className="flex-row items-center gap-2">
            <Input
              testID="home-new-item"
              className="flex-1 placeholder:text-muted-foreground"
              value={title}
              onChangeText={setTitle}
              onSubmitEditing={add}
              placeholder={t('items.newItem')}
              accessibilityLabel={t('items.newItem')}
              returnKeyType="done"
            />
            <Button testID="home-add" size="icon" disabled={!title.trim()} accessibilityLabel={t('items.add')} onPress={add}>
              <Icon as={Plus} size={24} />
            </Button>
          </View>
          {isPro ? null : <Text variant="muted">{t('items.free', { used: data.length, limit: FREE_ITEMS })}</Text>}
        </View>
      ) : (
        <ProLock testID="home-lock" title={t('items.lockTitle')} body={t('items.lockBody', { limit: FREE_ITEMS })} />
      )}
    </View>
  );

  return (
    <Screen testID="home-screen" scroll={false} className="p-0">
      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        contentContainerClassName="grow gap-2 px-5 py-4"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ListHeaderComponent={header}
        ListEmptyComponent={
          loaded ? (
            <View testID="home-empty" className="flex-1 items-center justify-center gap-3 py-8">
              <View className="size-20 items-center justify-center rounded-full bg-accent">
                <Icon as={ListPlus} className="size-10 text-accent-foreground" />
              </View>
              <Text variant="h4" className="text-center">
                {t('items.emptyTitle')}
              </Text>
              <Text className="text-center text-muted-foreground">{t('items.emptyBody')}</Text>
            </View>
          ) : undefined
        }
        renderItem={({ item }) => (
          <View testID={`home-item-${item.id}`} className="flex-row items-center gap-2 rounded-lg border border-border bg-card py-1 pe-1 ps-4">
            <Text className="flex-1 py-2">{item.title}</Text>
            <Button
              testID={`home-delete-${item.id}`}
              variant="ghost"
              size="icon"
              accessibilityLabel={`${t('items.delete')}, ${item.title}`}
              onPress={() => confirmDelete(item)}
            >
              <Icon as={Trash2} size={20} className="text-muted-foreground" />
            </Button>
          </View>
        )}
      />
    </Screen>
  );
}
