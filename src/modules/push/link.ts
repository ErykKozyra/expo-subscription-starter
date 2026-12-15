/** Routes a push may open. Add your app's own; never routes that change state or claim something (for example /account/deleted). */
export const PUSH_ROUTES = ['/', '/settings', '/upgrade', '/legal'];

/**
 * A notification may carry `data.url`. Only in-app paths are followed: a push must never open another
 * scheme or host. Returns the path to push on the router, or null.
 */
export function pushTargetFromData(data: unknown): string | null {
  const url = (data as { url?: unknown } | null | undefined)?.url;
  if (typeof url !== 'string') return null;
  // One leading slash, no scheme, no protocol-relative "//host".
  const safe = /^\/(?!\/)[\w\-./?=&%]*$/.test(url) && !url.includes('..');
  const path = url.split('?')[0];
  return safe && PUSH_ROUTES.some((route) => path === route || (route !== '/' && path.startsWith(`${route}/`))) ? url : null;
}
