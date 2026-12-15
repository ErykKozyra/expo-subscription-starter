// Supabase session storage: an encrypted MMKV instance whose key lives in the Keychain/Keystore.
// Deviation from Supabase's LargeSecureStore example (AsyncStorage + aes-js + a key per item):
// MMKV is already a dependency and encrypts natively with AES, so no aes-js, no AsyncStorage and no
// react-native-get-random-values. One random key is made once; the session itself never touches
// SecureStore, so its 2 KB value limit does not matter.
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { createMMKV, deleteMMKV, type MMKV } from 'react-native-mmkv';

export const AUTH_STORAGE_ID = 'auth';
export const AUTH_KEY_NAME = 'auth-storage-key';
// THIS_DEVICE_ONLY: a restored backup on a new device has the MMKV file but not the key, so it starts signed out.
const KEY_OPTIONS: SecureStore.SecureStoreOptions = { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY };

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const VALID_KEY = /^[A-Za-z0-9_-]{32}$/;

/** 32 ASCII characters (192 random bits). MMKV takes the key as a string of at most 32 bytes for AES-256. */
export function newEncryptionKey(): string {
  return Array.from(Crypto.getRandomBytes(32), (byte) => ALPHABET[byte & 63]).join('');
}

type AuthStore = Pick<MMKV, 'getString' | 'set' | 'remove' | 'clearAll'>;

/** Memory only, for a run where the Keychain cannot be read: nothing is persisted and the user appears signed out. */
function memoryStore(): AuthStore {
  const values = new Map<string, string>();
  return {
    getString: (key) => values.get(key),
    set: (key, value) => void values.set(key, String(value)),
    remove: (key) => values.delete(key),
    clearAll: () => values.clear(),
  };
}

/**
 * Opens the store. A missing or malformed key means the old data cannot be decrypted: it is dropped and the user
 * starts signed out. A read that throws (iOS before the first unlock after a reboot, for example a background launch)
 * says nothing about the key, so the file stays untouched and this run gets a memory-only store.
 */
export function openAuthStore(): AuthStore {
  let key: string | null;
  try {
    key = SecureStore.getItem(AUTH_KEY_NAME, KEY_OPTIONS);
  } catch {
    return memoryStore();
  }
  if (!key || !VALID_KEY.test(key)) {
    key = newEncryptionKey();
    deleteMMKV(AUTH_STORAGE_ID);
    try {
      SecureStore.setItem(AUTH_KEY_NAME, key, KEY_OPTIONS);
    } catch {
      // The key works for this run only; the next start finds no key and begins clean again.
    }
  }
  const config = { id: AUTH_STORAGE_ID, encryptionKey: key, encryptionType: 'AES-256' as const };
  try {
    return createMMKV(config);
  } catch {
    deleteMMKV(AUTH_STORAGE_ID); // corrupt file
    return createMMKV(config);
  }
}

let store: AuthStore | undefined;
const db = () => (store ??= openAuthStore());

/** The storage shape supabase-js expects (`auth.storage`). Opened on first use. */
export const authStorage = {
  getItem: (key: string): string | null => {
    try {
      return db().getString(key) ?? null;
    } catch {
      return null;
    }
  },
  setItem: (key: string, value: string): void => {
    db().set(key, value);
  },
  removeItem: (key: string): void => {
    db().remove(key);
  },
};

/** Removes the stored session and everything else supabase-js keeps. The key stays for the next sign-in. */
export function clearAuthStorage(): void {
  db().clearAll();
}
