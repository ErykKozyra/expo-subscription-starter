// Drizzle Studio (https://orm.drizzle.team/docs/drizzle-kit-studio) in dev builds only: open the studio from the
// Expo dev menu to browse the database. A no-op hook in release builds, where the plugin is never required.
import { expoDb } from './client';

// eslint-disable-next-line @typescript-eslint/no-require-imports -- dev only: the plugin must not load in release builds
const useStudio: (db: typeof expoDb) => void = __DEV__ ? require('expo-drizzle-studio-plugin').useDrizzleStudio : () => undefined;

export function useDatabaseStudio() {
  useStudio(expoDb);
}
