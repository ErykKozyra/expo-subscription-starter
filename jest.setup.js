// Native modules that have no Jest mock of their own.
jest.mock('expo-localization', () => ({
  getLocales: () => [{ languageTag: 'en-US', languageCode: 'en', regionCode: 'US' }],
}));

// MMKV is a Nitro module; tests get an in-memory store with the same API subset.
jest.mock('react-native-mmkv', () => ({
  createMMKV: () => {
    const data = new Map();
    return {
      getString: (key) => data.get(key),
      getBoolean: (key) => data.get(key),
      set: (key, value) => data.set(key, value),
      remove: (key) => data.delete(key),
      clearAll: () => data.clear(),
    };
  },
}));

// A phone in a place without a law about the age. A test about the age brings its own.
jest.mock('expo-age-range', () => ({ isEligibleForAgeFeaturesAsync: () => Promise.resolve(false) }));
