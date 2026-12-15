import { randomBytes as mockRandomBytes } from 'node:crypto';

import * as SecureStore from 'expo-secure-store';
import { createMMKV, deleteMMKV } from 'react-native-mmkv';

import { AUTH_KEY_NAME, AUTH_STORAGE_ID, newEncryptionKey, openAuthStore } from '../session-storage';

jest.mock('expo-crypto', () => ({ getRandomBytes: (n: number) => new Uint8Array(mockRandomBytes(n)) }));
jest.mock('expo-secure-store', () => ({ AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 1, getItem: jest.fn(), setItem: jest.fn() }));
jest.mock('react-native-mmkv', () => ({ createMMKV: jest.fn(() => ({})), deleteMMKV: jest.fn(() => true) }));

const getItem = SecureStore.getItem as jest.Mock;
const setItem = SecureStore.setItem as jest.Mock;
const create = createMMKV as jest.Mock;
const remove = deleteMMKV as jest.Mock;

const VALID = /^[A-Za-z0-9_-]{32}$/;

beforeEach(() => {
  jest.clearAllMocks();
  create.mockImplementation(() => ({}));
});

describe('newEncryptionKey', () => {
  it('is 32 ASCII characters (fits AES-256 in MMKV) and differs every time', () => {
    const keys = new Set(Array.from({ length: 50 }, newEncryptionKey));
    expect(keys.size).toBe(50);
    for (const key of keys) expect(key).toMatch(VALID);
  });
});

describe('openAuthStore', () => {
  it('reuses a stored key and keeps the data', () => {
    const key = newEncryptionKey();
    getItem.mockReturnValue(key);
    openAuthStore();
    expect(create).toHaveBeenCalledWith({ id: AUTH_STORAGE_ID, encryptionKey: key, encryptionType: 'AES-256' });
    expect(remove).not.toHaveBeenCalled();
    expect(setItem).not.toHaveBeenCalled();
  });

  it('creates and stores a new key when none exists, dropping data it can no longer read', () => {
    getItem.mockReturnValue(null);
    openAuthStore();
    const [name, stored] = setItem.mock.calls[0];
    expect(name).toBe(AUTH_KEY_NAME);
    expect(stored).toMatch(VALID);
    expect(remove).toHaveBeenCalledWith(AUTH_STORAGE_ID);
    expect(create).toHaveBeenCalledWith(expect.objectContaining({ encryptionKey: stored }));
    expect(remove.mock.invocationCallOrder[0]).toBeLessThan(create.mock.invocationCallOrder[0]);
  });

  it('keeps the file and uses memory only for this run when the key store throws (locked device)', () => {
    getItem.mockImplementation(() => {
      throw new Error('errSecInteractionNotAllowed');
    });
    let store: ReturnType<typeof openAuthStore> | undefined;
    expect(() => (store = openAuthStore())).not.toThrow();
    expect(remove).not.toHaveBeenCalled();
    expect(setItem).not.toHaveBeenCalled();
    expect(create).not.toHaveBeenCalled();
    expect(store!.getString('session')).toBeUndefined();
    store!.set('session', 'value');
    expect(store!.getString('session')).toBe('value');
    store!.remove('session');
    expect(store!.getString('session')).toBeUndefined();
  });

  it('replaces a malformed key', () => {
    getItem.mockReturnValue('short');
    openAuthStore();
    expect(remove).toHaveBeenCalled();
    expect(create.mock.calls[0][0].encryptionKey).not.toBe('short');
  });

  it('still opens when the new key cannot be saved', () => {
    getItem.mockReturnValue(null);
    setItem.mockImplementation(() => {
      throw new Error('Keychain locked');
    });
    expect(() => openAuthStore()).not.toThrow();
    expect(create).toHaveBeenCalledTimes(1);
  });

  it('starts clean when the file cannot be opened', () => {
    getItem.mockReturnValue(newEncryptionKey());
    create.mockImplementationOnce(() => {
      throw new Error('corrupt');
    });
    expect(() => openAuthStore()).not.toThrow();
    expect(remove).toHaveBeenCalledWith(AUTH_STORAGE_ID);
    expect(create).toHaveBeenCalledTimes(2);
  });
});
