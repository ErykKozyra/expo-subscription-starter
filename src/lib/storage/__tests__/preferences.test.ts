import { defaultPreferences, usePreferences } from '../preferences';

const merge = usePreferences.persist.getOptions().merge!;
const current = usePreferences.getState();

test('a saved language that is no longer shipped falls back to system', () => {
  expect(merge({ ...defaultPreferences, language: 'ja' }, current).language).toBe('system');
});

test('a shipped language and other fields are kept', () => {
  const merged = merge({ ...defaultPreferences, language: 'pl', theme: 'dark' }, current);
  expect(merged.language).toBe('pl');
  expect(merged.theme).toBe('dark');
});
