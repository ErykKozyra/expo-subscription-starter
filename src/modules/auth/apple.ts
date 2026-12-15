import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import { Platform } from 'react-native';

import { getSupabase } from './supabase';

// Guideline 4.8 requires an equivalent login option that limits data to name and email, lets users hide their email and does no ad tracking. Sign in with Apple satisfies this, so keep it when adding any third-party login.
// Google (or any other provider) goes next to this file as its own module and its own button on the sign-in screen.

/** Raw nonce for Supabase and its SHA-256 (hex) for Apple. Supabase hashes the raw nonce and compares it with the one inside Apple's token. */
export async function createNonce(): Promise<{ raw: string; hashed: string }> {
  const raw = Array.from(Crypto.getRandomBytes(32), (byte) => byte.toString(16).padStart(2, '0')).join('');
  const hashed = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, raw);
  return { raw, hashed };
}

export function displayNameOf(name: AppleAuthentication.AppleAuthenticationFullName | null): string {
  if (!name) return '';
  return [name.givenName, name.middleName, name.familyName].filter(Boolean).join(' ').trim();
}

const isCancel = (error: unknown) => (error as { code?: unknown } | null)?.code === 'ERR_REQUEST_CANCELED';

export async function isAppleSignInAvailable(): Promise<boolean> {
  if (Platform.OS !== 'ios' || !getSupabase()) return false;
  return AppleAuthentication.isAvailableAsync().catch(() => false);
}

/**
 * Saves the name as auth user metadata (`full_name`), tried twice. A database trigger copies it into an empty
 * profiles.display_name in the same transaction (supabase/migrations). Only when the metadata write fails is the
 * profile written directly. `is null` keeps a name that is already saved.
 */
async function saveAppleName(supabase: NonNullable<ReturnType<typeof getSupabase>>, userId: string, fullName: string): Promise<void> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const { error } = await supabase.auth.updateUser({ data: { full_name: fullName } });
    if (!error) return;
  }
  const { error } = await supabase.from('profiles').update({ display_name: fullName }).eq('id', userId).is('display_name', null);
  if (error) console.warn('[auth] Could not save the Apple display name.');
}

/** Native Sign in with Apple, then a Supabase session from Apple's identity token. Cancelling returns 'cancelled'; any other failure throws. */
export async function signInWithApple(): Promise<'signedIn' | 'cancelled'> {
  const supabase = getSupabase();
  if (!supabase) throw new Error('Auth is not configured.');
  const nonce = await createNonce();

  let credential: AppleAuthentication.AppleAuthenticationCredential;
  try {
    credential = await AppleAuthentication.signInAsync({
      requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME, AppleAuthentication.AppleAuthenticationScope.EMAIL],
      nonce: nonce.hashed,
    });
  } catch (error) {
    if (isCancel(error)) return 'cancelled';
    throw error;
  }
  if (!credential.identityToken) throw new Error('Apple returned no identity token.');

  const { data, error } = await supabase.auth.signInWithIdToken({ provider: 'apple', token: credential.identityToken, nonce: nonce.raw });
  if (error) throw error;

  // Apple token revocation extension point: to revoke on account deletion, send credential.authorizationCode
  // to an edge function here, exchange it with Apple for a refresh token (needs the Sign in with Apple key)
  // and store that server-side only. Not shipped: see the module README for the manual path.

  // Apple sends the name only on the first authorization, so it must not get lost.
  const displayName = displayNameOf(credential.fullName);
  if (displayName && data.user) await saveAppleName(supabase, data.user.id, displayName);
  return 'signedIn';
}
