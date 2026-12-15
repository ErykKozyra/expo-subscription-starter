import { FunctionsFetchError, FunctionsHttpError } from '@supabase/supabase-js';

import { clearAuthStorage } from './session-storage';
import { getSupabase } from './supabase';

export type DeleteAccountErrorCode = 'unavailable' | 'notSignedIn' | 'network' | 'failed';

/** `code` picks the translated message; the message itself is for logs only. */
export class DeleteAccountError extends Error {
  constructor(readonly code: DeleteAccountErrorCode) {
    super(`Account deletion failed (${code}).`);
    this.name = 'DeleteAccountError';
  }
}

/** Deletes the account on the server (edge function `delete-account`, caller taken from the session token), then the local session. */
export async function deleteAccount(): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) throw new DeleteAccountError('unavailable');
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new DeleteAccountError('notSignedIn');

  const { error } = await supabase.functions.invoke('delete-account', { method: 'POST' });
  if (error) {
    if (error instanceof FunctionsFetchError) throw new DeleteAccountError('network');
    if (error instanceof FunctionsHttpError && (error.context as Response | undefined)?.status === 401) throw new DeleteAccountError('notSignedIn');
    throw new DeleteAccountError('failed');
  }

  // The user no longer exists on the server, so only the local session is dropped.
  await supabase.auth.signOut({ scope: 'local' }).catch(() => undefined);
  clearAuthStorage();
}
