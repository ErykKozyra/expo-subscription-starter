// User-authenticated edge functions (https://supabase.com/docs/guides/functions/auth).
//
// 1. `verify_jwt = true` for the function in supabase/config.toml: the platform rejects requests without
//    a valid user JWT before the code runs.
// 2. `withSupabase({ auth: 'user' })` from @supabase/server verifies the JWT again against the project's
//    JWKS (SUPABASE_JWKS, or <SUPABASE_URL>/auth/v1/.well-known/jwks.json), answers CORS preflight and
//    adds CORS headers. The caller's id is `ctx.userClaims.id` (the token's `sub`). Never take a user id
//    from the request body.
// 3. `ctx.supabaseAdmin` is built from the `default` key in SUPABASE_SECRET_KEYS (JSON, provided by the
//    platform and by `supabase start`). It bypasses RLS: filter every query by the caller's id.
//
// The app calls these with `supabase.functions.invoke(name)`, which sends the session token.
import { type SupabaseContext, withSupabase } from 'npm:@supabase/server@1';

export type Caller = { userId: string; admin: SupabaseContext['supabaseAdmin'] };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const json = (body: unknown, status = 200) => Response.json(body, { status });

/** Runs `handler` only for a signed-in user. Errors come back as `{ error: 'internal' }` without details. */
export function userFunction(handler: (req: Request, caller: Caller) => Promise<Response>) {
  return withSupabase({ auth: 'user', errors: { detailed: false } }, async (req, ctx) => {
    const userId = ctx.userClaims?.id;
    if (ctx.userClaims?.role !== 'authenticated' || !userId || !UUID.test(userId)) return json({ error: 'unauthorized' }, 401);
    try {
      return await handler(req, { userId, admin: ctx.supabaseAdmin });
    } catch (error) {
      console.error('Function failed:', error instanceof Error ? error.message : 'unknown error');
      return json({ error: 'internal' }, 500);
    }
  });
}
