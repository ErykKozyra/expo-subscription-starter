import type { ErrorEvent } from '@sentry/react-native';

import { redact, scrubBreadcrumb, scrubEvent } from '../scrub';

describe('crash report scrubbing', () => {
  it('redacts quoted values in messages, whatever the quote style', () => {
    expect(redact(`Item "Anna's notes" not found`)).toBe('Item "…" not found');
    expect(redact("Cannot read property 'title' of undefined")).toBe("Cannot read property '…' of undefined");
    expect(redact("Can't open 'Jan Kowalski'")).toBe("Can't open '…'");
    expect(redact('Brak „Jan Kowalski” w bazie')).toBe('Brak „…” w bazie');
    expect(redact('Missing “Jan” and «Marie»')).toBe('Missing “…” and «…»');
    expect(redact(`Note "${'long '.repeat(80)}" failed`)).toBe('Note "…" failed');
    expect(redact('Note "line one\nline two" failed')).toBe('Note "…" failed');
  });

  it('drops the bound values that Drizzle appends to a failed query', () => {
    expect(redact('Failed query: insert into "items" ("title") values (?)\nparams: My private diary,2026-11-28')).toBe(
      'Failed query: insert into "items" ("title") values (?)\nparams: …',
    );
  });

  it('drops console breadcrumbs and strips data that may hold user content', () => {
    expect(scrubBreadcrumb({ category: 'console', message: 'secret' })).toBeNull();
    expect(scrubBreadcrumb({ category: 'touch', message: 'Touch event within element: Jan Kowalski', data: { path: [{ label: 'Jan' }] } })).toEqual({ category: 'touch' });
    expect(scrubBreadcrumb({ category: 'ui.multiClick', message: 'Jan Kowalski' })).toEqual({ category: 'ui.multiClick' });
    expect(scrubBreadcrumb({ type: 'http', category: 'xhr', data: { url: 'https://api.example.com/items?q=jan', method: 'GET', status_code: 200, body: 'x' } })).toEqual({
      type: 'http',
      category: 'xhr',
      data: { url: 'https://api.example.com/items', method: 'GET', status_code: 200 },
    });
  });

  it('removes user, extra and request from events and redacts exception values', () => {
    const event = {
      type: undefined,
      user: { id: '1', email: 'a@b.c' },
      extra: { note: 'private' },
      request: { data: 'x' },
      exception: { values: [{ type: 'Error', value: 'Bad title "My diary"' }] },
    } as ErrorEvent;
    const scrubbed = scrubEvent(event);
    expect(scrubbed.user).toBeUndefined();
    expect(scrubbed.extra).toBeUndefined();
    expect(scrubbed.request).toBeUndefined();
    expect(scrubbed.exception?.values?.[0].value).toBe('Bad title "…"');
  });
});
