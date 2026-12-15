import fs from 'node:fs';
import path from 'node:path';

import { languageCodes } from '../../src/config/app';
import { PAGES, TEMPLATE_MARKER, fillTemplate, pickPage, renderMarkdown, templateFlags, templateVars } from '../lib/legal';

describe('renderMarkdown', () => {
  it('renders headings, lists, quotes, bold, links and line breaks, and escapes HTML', () => {
    const html = renderMarkdown('# Title\n\nLine one\nLine <two>\n\n- **bold** item\n- [link](https://example.com/a)\n\n> note');
    expect(html).toBe(
      '<h1>Title</h1>\n<p>Line one<br>Line &lt;two&gt;</p>\n<ul><li><strong>bold</strong> item</li><li><a href="https://example.com/a">link</a></li></ul>\n<blockquote>note</blockquote>',
    );
  });
});

describe('fillTemplate and pickPage', () => {
  it('fills known variables and rejects unknown ones', () => {
    expect(fillTemplate('{{a}} and {{b}}', { a: '1', b: '2' })).toBe('1 and 2');
    expect(() => fillTemplate('{{missing}}', {})).toThrow('{{missing}}');
  });

  it('keeps {{#if}} blocks by flag or non-empty variable, inverts with !, nests, works inline and drops tag lines', () => {
    const text = 'Email: x\n{{#if phone}}\nPhone: {{phone}}\n{{/if}}\n{{#if auth}}\nA{{#if !optIn}} not in{{/if}}{{#if optIn}} in{{/if}}\n{{/if}}\nEnd';
    expect(fillTemplate(text, { phone: '' }, { auth: true, optIn: false })).toBe('Email: x\nA not in\nEnd');
    expect(fillTemplate(text, { phone: '+1' }, { auth: false, optIn: true })).toBe('Email: x\nPhone: +1\nEnd');
    expect(fillTemplate(text, { phone: '  ' }, { auth: true, optIn: true })).toBe('Email: x\nA in\nEnd');
  });

  it('rejects unknown conditions and unbalanced blocks', () => {
    expect(() => fillTemplate('{{#if nope}}x{{/if}}', {}, {})).toThrow('{{#if nope}}');
    expect(() => fillTemplate('{{#if a}}x', {}, { a: true })).toThrow('Unbalanced');
    expect(() => fillTemplate('x{{/if}}', {}, {})).toThrow('Unbalanced');
  });

  it('falls back to the English source for a missing page', () => {
    const files = { 'en/privacy.md': 'EN', 'de/privacy.md': 'DE' };
    expect(pickPage(files, 'de', 'privacy')).toEqual({ language: 'de', text: 'DE' });
    expect(pickPage(files, 'pl', 'privacy')).toEqual({ language: 'en', text: 'EN' });
    expect(pickPage(files, 'pl', 'support')).toBeNull();
  });
});

describe('legal templates in the repo', () => {
  const dir = path.join(__dirname, '..', '..', 'legal');
  // Every flag combination the config allows, so a block that only shows up with auth or optIn is checked too.
  const combos = [false, true].flatMap((on) =>
    (['optIn', 'optOut', 'consentNone'] as const).map((mode) => ({
      ...Object.fromEntries(Object.keys(templateFlags()).map((k) => [k, on])),
      optIn: mode === 'optIn',
      optOut: mode === 'optOut',
      consentNone: mode === 'consentNone',
    })),
  );

  // A heading followed by nothing, or by a heading of the same or a higher level, lost all its text.
  const emptySections = (md: string) => {
    const blocks = md.trim().split(/\n{2,}/);
    const level = (b: string | undefined) => (b ? (/^(#{1,3}) /.exec(b)?.[1].length ?? 0) : 0);
    return blocks.filter((b, i) => level(b) && (i === blocks.length - 1 || (level(blocks[i + 1]) > 0 && level(blocks[i + 1]) <= level(b))));
  };

  it.each(languageCodes)('%s has every page, a marker only as the first line, only known names and no empty section', (language) => {
    const empty = templateVars(language);
    const filled = Object.fromEntries(Object.entries(empty).map(([k, v]) => [k, v || `${k} value`]));
    for (const page of PAGES) {
      const text = fs.readFileSync(path.join(dir, language, `${page}.md`), 'utf8');
      // A reviewed page has no marker; an unreviewed one starts with it.
      expect(text.indexOf(TEMPLATE_MARKER)).toBeLessThanOrEqual(2);
      for (const vars of [empty, filled]) {
        for (const flags of combos) {
          const md = fillTemplate(text, vars, flags);
          expect(md).not.toMatch(/\{\{|\}\}/);
          expect(emptySections(md)).toEqual([]);
        }
      }
    }
  });
});
