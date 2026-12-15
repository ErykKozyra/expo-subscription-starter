// Builds the website for GitHub Pages into site/dist: site/page.html wrapped into a full document with the search and
// sharing tags of site/head.html, the files of site/public next to it, the app screenshots copied from docs/media, and a
// sitemap. The phone preview on the page is fed from the app itself: its strings from src/locales, its colours from
// src/theme/tokens.ts and its languages from src/config/app.ts. Only the keys the page names are read, and a missing
// one stops the build with the file and the key.
import fs from 'node:fs';
import path from 'node:path';

const site = 'https://erykkozyra.github.io/expo-subscription-starter/';
const out = 'site/dist';
const read = (file) => fs.readFileSync(file, 'utf8');
const fail = (message) => {
  throw new Error(`build-site: ${message}`);
};

const page = read('site/page.html');
const version = JSON.parse(read('package.json')).version;
const date = new Date().toISOString().slice(0, 10);

// languages: code, native name and store locales, from the `languages` object of src/config/app.ts
const config = read('src/config/app.ts');
const languages = {};
const languageBlock =
  config.match(/export const languages = \{([\s\S]*?)\n\} as const;/)?.[1] ?? fail('no `languages` object in src/config/app.ts');
for (const [, code, stores, name] of languageBlock.matchAll(
  /^\s*'?([\w-]+)'?: \{ storeLocales: \[([^\]]*)\], nativeName: '([^']+)' \}/gm,
)) {
  languages[code] = { name, stores: [...stores.matchAll(/'([^']+)'/g)].map((match) => match[1]) };
}
const codes = Object.keys(languages);
// the copy on the page says "eight languages" and the terminal lists them: keep both honest
if (codes.length !== 8) fail(`site/page.html says eight languages, src/config/app.ts has ${codes.length}. Update the page copy.`);
const listed = [...page.matchAll(/<span class="ok">✓<\/span> ([\w-]+)<\/span>/g)].map((match) => match[1]);
if (listed.join() !== codes.join())
  fail(`the terminal on the page lists "${listed.join(' ')}", the app ships "${codes.join(' ')}"`);

// strings: every key the page script asks for with T('key') or TP('plural.base', count), in every language
const flatten = (object, prefix = '') =>
  Object.entries(object).flatMap(([key, value]) =>
    typeof value === 'string' ? [[prefix + key, value]] : flatten(value, `${prefix}${key}.`),
  );
const keys = [...new Set([...page.matchAll(/\bT\(\s*'([^']+)'/g)].map((match) => match[1]))];
const plurals = [...new Set([...page.matchAll(/\bTP\(\s*'([^']+)'/g)].map((match) => match[1]))];
if (keys.length === 0) fail("site/page.html asks for no strings: the T('key') calls are gone");
const strings = {};
for (const code of codes) {
  const file = `src/locales/${code}.json`;
  const all = Object.fromEntries(flatten(JSON.parse(read(file))));
  strings[code] = {};
  for (const key of keys) strings[code][key] = all[key] ?? fail(`${file} has no key "${key}" (used by site/page.html)`);
  for (const base of plurals) {
    const forms = Object.keys(all).filter((key) => key.startsWith(`${base}_`));
    if (forms.length === 0) fail(`${file} has no plural forms of "${base}" (used by site/page.html)`);
    for (const key of forms) strings[code][key] = all[key];
  }
}

// colours: the light and dark palette of src/theme/tokens.ts as CSS variables on the phone
const tokens = read('src/theme/tokens.ts');
const brand = {
  'app.colors.brand': config.match(/\bbrand: '(#[0-9a-f]{6})'/i)?.[1],
  'app.colors.brandDark': config.match(/\bbrandDark: '(#[0-9a-f]{6})'/i)?.[1],
};
const kebab = (name) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
const phoneTokens = ['light', 'dark']
  .map((scheme) => {
    const block =
      tokens.match(new RegExp(`\\b${scheme}: \\{([\\s\\S]*?)\\n  \\}`))?.[1] ??
      fail(`no "${scheme}" palette in src/theme/tokens.ts`);
    const vars = [...block.matchAll(/^\s*(\w+): (?:'(#[0-9a-f]{6})'|(app\.colors\.\w+)),/gim)].map(([, name, hex, ref]) => {
      const value =
        hex ?? brand[ref] ?? fail(`src/theme/tokens.ts uses ${ref}, which src/config/app.ts does not define as a hex colour`);
      return `--p-${kebab(name)}:${value}`;
    });
    for (const name of [
      'background',
      'foreground',
      'primary',
      'primary-foreground',
      'muted-foreground',
      'border',
      'card',
      'accent',
    ]) {
      if (!vars.some((entry) => entry.startsWith(`--p-${name}:`)))
        fail(`src/theme/tokens.ts has no "${name}" colour in the ${scheme} palette`);
    }
    return `.phone[data-theme='${scheme}']{${vars.join(';')}}`;
  })
  .join('\n');

const marker = {
  tokens: '/* build:phone-tokens */',
  data: /(<script type="application\/json" id="app-data">)[\s\S]*?(<\/script>)/,
};
if (!page.includes(marker.tokens) || !marker.data.test(page))
  fail('site/page.html lost its build markers (phone tokens or app data)');
const data = JSON.stringify({ languages, strings }).replace(/</g, '\\u003c');
const filled = page.replace(marker.tokens, phoneTokens).replace(marker.data, (_, open, close) => `${open}${data}${close}`);

const head = read('site/head.html').replace('{{version}}', version).replace('{{date}}', date);

// the page's own short title is for a local preview; the head file has the full one
const styleStart = filled.indexOf('<style>');
const styleEnd = filled.indexOf('</style>') + '</style>'.length;
if (styleStart < 0 || styleEnd < styleStart) fail('site/page.html needs one <style> block before its content');
const style = filled.slice(styleStart, styleEnd);
const body = filled.slice(styleEnd).trim();

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
${head}${style}
</head>
<body>
${body}
</body>
</html>
`;

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), html);
fs.cpSync('site/public', out, { recursive: true });
fs.cpSync('docs/media/screenshots', path.join(out, 'screenshots'), { recursive: true });
fs.writeFileSync(
  path.join(out, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${site}</loc><lastmod>${date}</lastmod></url>
</urlset>
`,
);

// every local file the page points at must exist in the output, or the build fails here instead of on the live site
const shots = [...new Set([...page.matchAll(/data-shot="([^"]+)"/g)].map((match) => match[1]))];
const local = [
  ...[...html.matchAll(/(?:src|href)="(?!https?:|#|\.\/|data:)([^"]+)"/g)].map((match) => match[1]),
  ...[...style.matchAll(/url\('(?!data:)([^')]+)'\)/g)].map((match) => match[1]),
  ...codes.flatMap((code) => shots.map((shot) => `screenshots/${code}/${shot}.webp`)),
  'og.png',
];
const missing = [...new Set(local)].filter((file) => !fs.existsSync(path.join(out, file)));
if (missing.length > 0) fail(`missing in ${out}: ${missing.join(', ')}`);

console.log(`${out}/index.html`, html.length, 'bytes,', codes.length, 'languages,', keys.length, 'strings each');
