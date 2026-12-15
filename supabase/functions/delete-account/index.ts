// Deletes the caller's account: backup files, push tokens, profile, then the auth user.
// The user id comes only from the verified token (see ../_shared/auth.ts); the request body is never read.
// Safe to retry: every step is a no-op when its data is already gone.
import { type Caller, json, userFunction } from '../_shared/auth.ts';

const BUCKET = 'backups';
const PAGE = 100;

type Bucket = ReturnType<Caller['admin']['storage']['from']>;

/** Every object path under `prefix`, including sub-folders. Lists everything before anything is removed, so offsets stay valid. */
async function listPaths(bucket: Bucket, prefix: string): Promise<string[]> {
  const paths: string[] = [];
  for (let offset = 0; ; offset += PAGE) {
    const { data, error } = await bucket.list(prefix, { limit: PAGE, offset });
    if (error) throw error;
    for (const item of data) {
      const path = `${prefix}/${item.name}`;
      if (item.id === null) paths.push(...(await listPaths(bucket, path))); // folder
      else paths.push(path);
    }
    if (data.length < PAGE) return paths;
  }
}

export default {
  fetch: userFunction(async (req, { userId, admin }) => {
    if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

    // Through the Storage API, not SQL, so the files themselves are deleted, not only their rows.
    const bucket = admin.storage.from(BUCKET);
    const paths = await listPaths(bucket, userId);
    for (let i = 0; i < paths.length; i += PAGE) {
      const { error } = await bucket.remove(paths.slice(i, i + PAGE));
      if (error) throw error;
    }
    const { data: left, error: checkError } = await bucket.list(userId, { limit: 1 });
    if (checkError) throw checkError;
    if (left.length > 0) throw new Error('Backup objects remain after removal.');

    // Explicit, although the foreign keys cascade: the rows must be gone even if a cascade is ever dropped.
    const tokens = await admin.from('push_tokens').delete().eq('user_id', userId);
    if (tokens.error) throw tokens.error;
    const profile = await admin.from('profiles').delete().eq('id', userId);
    if (profile.error) throw profile.error;

    // Apple token revocation extension point: revoke the user's Apple refresh token here, before the user
    // is gone (POST https://appleid.apple.com/auth/revoke with a client secret signed by the Sign in with
    // Apple key). Not shipped because it cannot be verified without that key; see the module README.

    const { error: userError } = await admin.auth.admin.deleteUser(userId);
    if (userError) throw userError;

    return json({ deleted: true });
  }),
};
