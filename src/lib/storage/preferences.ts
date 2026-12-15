import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { languages, type Language } from '@/config/app';

import { persistStorage } from './mmkv';

export type ThemePreference = 'system' | 'light' | 'dark';

export type PreferencesState = {
  language: Language | 'system';
  theme: ThemePreference;
  /** null until the user decides (optIn) or the config default applies. */
  analyticsEnabled: boolean | null;
  crashReportsEnabled: boolean | null;
  consentAnswered: boolean;
  trialReminderEnabled: boolean;
  /** Remote push (features.remotePush): this device registered a push token for the signed-in user. */
  pushEnabled: boolean;
};

type Actions = {
  set: (patch: Partial<PreferencesState>) => void;
  reset: () => void;
};

export const defaultPreferences: PreferencesState = {
  language: 'system',
  theme: 'system',
  analyticsEnabled: null,
  crashReportsEnabled: null,
  consentAnswered: false,
  trialReminderEnabled: false,
  pushEnabled: false,
};

export const PREFERENCES_VERSION = 1;

export const usePreferences = create<PreferencesState & Actions>()(
  persist(
    (set) => ({
      ...defaultPreferences,
      set: (patch) => set(patch),
      reset: () => set(defaultPreferences),
    }),
    {
      name: 'preferences',
      version: PREFERENCES_VERSION,
      storage: persistStorage,
      // Add a branch per version bump: `if (version < 2) state = { ...state, newField: default }`.
      migrate: (persisted) => ({ ...defaultPreferences, ...(persisted as Partial<PreferencesState>) }),
      // A language removed from the config (no version bump) falls back to the device language.
      merge: (persisted, current) => {
        const state = { ...current, ...(persisted as Partial<PreferencesState>) };
        return state.language !== 'system' && !(state.language in languages) ? { ...state, language: 'system' } : state;
      },
      partialize: ({ set: _set, reset: _reset, ...state }) => state,
    },
  ),
);
