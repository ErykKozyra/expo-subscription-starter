import { createMMKV } from 'react-native-mmkv';
import { createJSONStorage, type StateStorage } from 'zustand/middleware';

/** Plain-text key-value store for preferences and app state. Never put secrets here. */
export const storage = createMMKV({ id: 'app' });

const mmkvStateStorage: StateStorage = {
  getItem: (key) => storage.getString(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: (key) => {
    storage.remove(key);
  },
};

export const persistStorage = createJSONStorage(() => mmkvStateStorage);
