import { restoreState } from '../restore';

type State = { language: string; theme: string; analyticsEnabled: boolean | null; pushEnabled: boolean };
const defaults: State = { language: 'system', theme: 'system', analyticsEnabled: null, pushEnabled: false };
const current: State = { language: 'en', theme: 'light', analyticsEnabled: false, pushEnabled: true };
const keep = ['analyticsEnabled', 'pushEnabled'] as const;

describe('restoreState', () => {
  it('takes known keys from the backup and keeps device and consent values', () => {
    const next = restoreState(current, { language: 'pl', theme: 'dark', analyticsEnabled: true, pushEnabled: false }, defaults, keep);
    expect(next).toEqual({ language: 'pl', theme: 'dark', analyticsEnabled: false, pushEnabled: true });
  });

  it('keeps the current value for keys the backup lacks and ignores unknown keys and a hostile __proto__', () => {
    const hostile = JSON.parse('{"theme":"dark","evil":1,"__proto__":{"polluted":true}}');
    const next = restoreState(current, hostile, defaults, keep);
    expect(next).toEqual({ language: 'en', theme: 'dark', analyticsEnabled: false, pushEnabled: true });
    expect(Object.keys(next)).toEqual(Object.keys(defaults));
    expect(({} as { polluted?: boolean }).polluted).toBeUndefined();
  });

  it('survives a backup without a state object', () => {
    expect(restoreState(current, undefined, defaults, keep)).toEqual(current);
    expect(restoreState(current, 'nope', defaults, keep)).toEqual(current);
  });
});
