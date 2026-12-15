import { pushTargetFromData } from '../link';

describe('pushTargetFromData', () => {
  it('accepts in-app paths', () => {
    expect(pushTargetFromData({ url: '/settings' })).toBe('/settings');
    expect(pushTargetFromData({ url: '/upgrade?placement=feature_gate' })).toBe('/upgrade?placement=feature_gate');
  });

  it('rejects anything that could leave the app or is malformed', () => {
    for (const url of ['/account/deleted', '/settings-evil', 'https://evil.example', 'myapp://x', '//evil.example', 'settings', '/../etc', 'javascript:alert(1)', '', 42, null]) {
      expect(pushTargetFromData({ url })).toBeNull();
    }
    expect(pushTargetFromData(undefined)).toBeNull();
    expect(pushTargetFromData('nope')).toBeNull();
  });
});
