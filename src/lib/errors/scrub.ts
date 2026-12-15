// No user content in crash reports. Sentry events keep the stack, the error type and app context;
// anything that could hold what the user typed or saved is removed or redacted.
import type { Breadcrumb, ErrorEvent } from '@sentry/react-native';

// Quote pairs seen in app messages. A quote only opens after the start, whitespace or punctuation, so the
// apostrophe in "Can't" does not start a match. No length cap: a long note is still a note.
const QUOTES = String.raw`(?<=^|[\s(\[{:,;=])(?:"[\s\S]*?"|'[\s\S]*?'|`+'`[\s\S]*?`'+String.raw`|“[\s\S]*?”|‘[\s\S]*?’|„[\s\S]*?[”“]|«[\s\S]*?»)`;
const QUOTED = new RegExp(QUOTES, 'g');

/**
 * Quoted text in messages is usually a value (a title, a name): replace it. Drizzle appends the bound
 * values of a failed query after "params:" without quotes: drop everything after it.
 */
export function redact(text: string): string {
  // The SQL itself only has placeholders and identifiers, so it stays readable.
  const query = /^(Failed query:[\s\S]*?\n?)params:[\s\S]*$/.exec(text);
  if (query) return `${query[1]}params: …`;
  return text.replace(QUOTED, (match) => `${match[0]}…${match.at(-1)}`);
}

// Breadcrumbs whose message is built from what the user sees or typed (Sentry's touch label comes from
// accessibilityLabel, testID or the visible child text).
const USER_TEXT_CATEGORIES = new Set(['touch', 'ui.click', 'ui.multiClick', 'ui.input']);

const stripQuery = (url: string) => url.split(/[?#]/)[0];

export function scrubBreadcrumb(breadcrumb: Breadcrumb): Breadcrumb | null {
  if (breadcrumb.category === 'console') return null;
  const message = USER_TEXT_CATEGORIES.has(breadcrumb.category ?? '') ? undefined : breadcrumb.message ? redact(breadcrumb.message) : breadcrumb.message;
  const scrubbed: Breadcrumb = { ...breadcrumb, message };
  if (breadcrumb.type === 'http' && typeof breadcrumb.data?.url === 'string') {
    scrubbed.data = { url: stripQuery(breadcrumb.data.url), method: breadcrumb.data.method, status_code: breadcrumb.data.status_code };
  } else {
    // Touch breadcrumbs carry labels, navigation breadcrumbs carry route params.
    delete scrubbed.data;
  }
  return scrubbed;
}

export function scrubEvent(event: ErrorEvent): ErrorEvent {
  const scrubbed: ErrorEvent = { ...event, user: undefined, extra: undefined, request: undefined };
  if (scrubbed.message) scrubbed.message = redact(scrubbed.message);
  if (scrubbed.exception?.values) {
    scrubbed.exception = {
      ...scrubbed.exception,
      values: scrubbed.exception.values.map((v) => ({ ...v, value: v.value ? redact(v.value) : v.value })),
    };
  }
  if (scrubbed.breadcrumbs) scrubbed.breadcrumbs = scrubbed.breadcrumbs.map(scrubBreadcrumb).filter((b): b is Breadcrumb => b !== null);
  return scrubbed;
}
