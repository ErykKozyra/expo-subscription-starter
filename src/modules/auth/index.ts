// Optional auth module (features.auth, off by default): Sign in with Apple or an email code, cloud backup,
// account deletion. The app never requires an account; signing in is an optional extra in Settings.
import { create } from 'zustand';

import { features } from '@/config/app';
import { analytics } from '@/lib/analytics';
import { currentLanguage, i18n } from '@/lib/i18n';
import { identifyPurchases } from '@/lib/purchases';
import { usePreferences } from '@/lib/storage/preferences';

import { getSupabase } from './supabase';

export type AuthUser = { id: string; email: string | null };
type AuthState = { status: 'loading' | 'signedOut' | 'signedIn'; user: AuthUser | null };

export const useAuth = create<AuthState>()(() => ({ status: 'loading', user: null }));

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const isValidEmail = (value: string) => EMAIL.test(value.trim());

function setSession(session: { user: { id: string; email?: string | null } } | null) {
  useAuth.setState(session ? { status: 'signedIn', user: { id: session.user.id, email: session.user.email ?? null } } : { status: 'signedOut', user: null });
}

/** The language the server uses for email templates and (with push) notifications. */
async function syncLanguage() {
  const supabase = getSupabase();
  const { user } = useAuth.getState();
  if (!supabase || !user) return;
  const language = currentLanguage();
  await supabase.from('profiles').update({ language }).eq('id', user.id);
  await supabase.auth.updateUser({ data: { language } });
}

let started = false;

/** Call once at startup. Restores the stored session, then follows sign-in and sign-out. */
export function startAuth() {
  if (started) return;
  started = true;
  const supabase = getSupabase();
  if (!supabase) {
    useAuth.setState({ status: 'signedOut', user: null });
    return;
  }
  void supabase.auth.getSession().then(({ data }) => setSession(data.session));
  supabase.auth.onAuthStateChange((event, session) => {
    setSession(session);
    // Not awaited inside the callback: supabase-js can deadlock when a callback calls back into the client.
    setTimeout(() => {
      if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION') void identifyPurchases(session?.user.id ?? null).then(syncLanguage);
      if (event === 'SIGNED_OUT') {
        usePreferences.getState().set({ pushEnabled: false }); // the next account on this device starts without push
        void identifyPurchases(null);
      }
    }, 0);
  });
  i18n.on('languageChanged', () => void syncLanguage());
}

/** Sends a one-time code. The language travels as user metadata so the email template can use it. */
export async function sendEmailCode(email: string): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) throw new Error('Auth is not configured.');
  const { error } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: true, data: { language: currentLanguage() } } });
  if (error) throw error;
}

export async function verifyEmailCode(email: string, code: string): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) throw new Error('Auth is not configured.');
  const { error } = await supabase.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: 'email' });
  if (error) throw error;
  analytics.track('sign_in_completed', { method: 'email' });
}

export async function signOut(): Promise<void> {
  // The push token goes first: it can only be deleted while the session still allows it. If that fails the
  // sign-out stops, so a token never stays behind on the server for a device that may change hands.
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- lazy require: the module's code must not run while its flag is off
  if (features.remotePush) await (require('@/modules/push') as typeof import('@/modules/push')).unregisterPush();
  // 'local' ends the session on this device even offline. The default signs out every device and does nothing without a
  // network. The returned error only says that the server could not be told, so it is ignored.
  await getSupabase()?.auth.signOut({ scope: 'local' });
}
