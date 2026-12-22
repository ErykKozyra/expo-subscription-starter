import { OLD, deriveNames, dropNameKeywords, renameText } from '../lib/rename';

describe('deriveNames', () => {
  it('derives slug, scheme and initials', () => {
    expect(deriveNames('Hair Notes', 'com.yourname.hairnotes')).toEqual({
      name: 'Hair Notes',
      slug: 'hair-notes',
      scheme: 'hairnotes',
      bundle: 'com.yourname.hairnotes',
      initials: 'HN',
    });
  });

  it('handles accents, a single word and an apostrophe', () => {
    expect(deriveNames('Café Log', 'com.a.cafe')).toMatchObject({ slug: 'cafe-log', scheme: 'cafelog' });
    expect(deriveNames('Notes', 'com.a.notes')).toMatchObject({ slug: 'notes', initials: 'N' });
    expect(deriveNames("Mom's Recipes", 'com.a.moms')).toMatchObject({ name: "Mom's Recipes", slug: 'moms-recipes', scheme: 'momsrecipes', initials: 'MR' });
  });

  it('keeps letters that have no accent to strip', () => {
    expect(deriveNames('Łódź Żółw', 'com.a.b')).toMatchObject({ slug: 'lodz-zolw', initials: 'LZ' });
    expect(deriveNames('Straße Øl Đak', 'com.a.b')).toMatchObject({ slug: 'strasse-ol-dak' });
    expect(deriveNames('Æther Œuvre cœur', 'com.a.b')).toMatchObject({ slug: 'aether-oeuvre-coeur' });
  });

  it('gives a name that starts with a digit a valid URL scheme', () => {
    expect(deriveNames('7 Minutes', 'com.a.b')).toMatchObject({ slug: '7-minutes', scheme: 'app7minutes' });
  });

  it('rejects an empty or too long name and a malformed bundle id', () => {
    expect(() => deriveNames(' ', 'com.a.b')).toThrow('--name');
    expect(() => deriveNames('x'.repeat(31), 'com.a.b')).toThrow('31 characters');
    expect(() => deriveNames('X', 'hairnotes')).toThrow('--bundle');
    expect(() => deriveNames('???', 'com.a.b')).toThrow('--name');
  });
});

describe('renameText', () => {
  const n = deriveNames('Hair Notes', 'com.yourname.hairnotes');

  it('replaces the name, ids, slug and scheme, bundle id first', () => {
    const text = `${OLD.bundle}.dev|${OLD.name}|${OLD.slug}|${OLD.scheme}`;
    expect(renameText(text, n, '.ts')).toBe('com.yourname.hairnotes.dev|Hair Notes|hair-notes|hairnotes');
  });

  it('leaves unrelated text alone', () => {
    expect(renameText('nothing to do here', n, '.md')).toBe('nothing to do here');
  });

  it('escapes the name for the file type, so every string still reads as the name', () => {
    for (const name of ["Mom's Recipes", 'Say "Hi" & Go', 'A\\B `$x` ${y}', '<b>']) {
      const names = deriveNames(name, 'com.a.b');
      for (const quote of ["'", '"', '`']) {
        // Our own escaped literal is read back the way TypeScript would read it.
        expect(new Function(`return ${renameText(`${quote}${OLD.name}${quote}`, names, '.ts')}`)()).toBe(name);
      }
      expect(JSON.parse(renameText(`{"title":"${OLD.name}"}`, names, '.json'))).toEqual({ title: name });
      expect(renameText(`# ${OLD.name}`, names, '.md')).toBe(`# ${name}`);
    }
    expect(renameText(`<b title='${OLD.name}'>`, deriveNames(`"R&B's" <3`, 'com.a.b'), '.html')).toBe("<b title='&quot;R&amp;B&#39;s&quot; &lt;3'>");
  });
});

describe('dropNameKeywords', () => {
  it('drops the keywords store:check would reject', () => {
    expect(dropNameKeywords({ 'en-US': 'planner,notes,notebook,habits', 'en-GB': 'diary' }, 'Hair Notes')).toEqual({ 'en-US': 'planner,notebook,habits', 'en-GB': 'diary' });
  });
});
