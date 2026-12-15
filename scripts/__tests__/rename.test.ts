import { OLD, deriveNames, renameText } from '../lib/rename';

describe('deriveNames', () => {
  it('derives slug, scheme, pascal case and initials', () => {
    expect(deriveNames('Hair Notes', 'com.yourname.hairnotes')).toEqual({
      name: 'Hair Notes',
      slug: 'hair-notes',
      scheme: 'hairnotes',
      pascal: 'HairNotes',
      bundle: 'com.yourname.hairnotes',
      initials: 'HN',
    });
  });

  it('handles accents and a single word', () => {
    expect(deriveNames('Żółw', 'com.a.b')).toMatchObject({ slug: 'zow', initials: 'Z' }); // letters without an ASCII form (ł) drop out
    expect(deriveNames('Café Log', 'com.a.cafe')).toMatchObject({ slug: 'cafe-log', pascal: 'CafeLog' });
    expect(deriveNames('Notes', 'com.a.notes')).toMatchObject({ slug: 'notes', initials: 'N' });
  });

  it('rejects an empty name and a malformed bundle id', () => {
    expect(() => deriveNames(' ', 'com.a.b')).toThrow('--name');
    expect(() => deriveNames('X', 'hairnotes')).toThrow('--bundle');
    expect(() => deriveNames('???', 'com.a.b')).toThrow('--name');
  });
});

describe('renameText', () => {
  const n = deriveNames('Hair Notes', 'com.yourname.hairnotes');

  it('replaces the name, ids, slug, scheme and the Xcode name, bundle id first', () => {
    const text = `${OLD.bundle}.dev|${OLD.name}|${OLD.slug}|${OLD.scheme}|${OLD.pascal}Preview`;
    expect(renameText(text, n)).toBe('com.yourname.hairnotes.dev|Hair Notes|hair-notes|hairnotes|HairNotesPreview');
  });

  it('leaves unrelated text alone', () => {
    expect(renameText('nothing to do here', n)).toBe('nothing to do here');
  });
});
