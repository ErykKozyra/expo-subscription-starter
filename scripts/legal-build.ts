// Renders legal/<language>/*.md into a static site: legal-site/<slug>/<language>/<page>/index.html
// (deploy the legal-site folder to any static host). A page missing in a language falls back to English.
import fs from 'node:fs';
import path from 'node:path';

import { app, features, languageCodes, resolvePerLanguage, type Language } from '../src/config/app';
import { PAGES, TEMPLATE_MARKER, fillTemplate, pageHtml, pickPage, renderMarkdown, templateFlags, templateVars } from './lib/legal';

const root = path.join(__dirname, '..');
const sourceDir = path.join(root, 'legal');
const outDir = path.join(root, 'legal-site', app.slug);

const files: Record<string, string> = {};
for (const lang of fs.existsSync(sourceDir) ? fs.readdirSync(sourceDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) : []) {
  for (const file of fs.readdirSync(path.join(sourceDir, lang))) files[`${lang}/${file}`] = fs.readFileSync(path.join(sourceDir, lang, file), 'utf8');
}
const hasTerms = Object.keys(files).some((f) => f.endsWith('/terms.md')); // terms.md exists only for a custom EULA
// The account deletion page is only needed (and only true) when the auth module is on.
const pages: string[] = [...PAGES.filter((p) => p !== 'account-deletion' || features.auth), ...(hasTerms ? ['terms'] : [])];

fs.rmSync(path.join(root, 'legal-site'), { recursive: true, force: true });
let templates = 0;
let fallbacks = 0;
for (const language of languageCodes) {
  for (const page of pages) {
    const picked = pickPage(files, language as Language, page);
    if (!picked) throw new Error(`legal/${language}/${page}.md is missing and there is no English source to fall back to.`);
    if (picked.language !== language) {
      fallbacks++;
      console.warn(`! ${language}/${page}: no translation, using ${picked.language}`);
    }
    const md = fillTemplate(picked.text, templateVars(language as Language), templateFlags());
    if (md.includes(TEMPLATE_MARKER)) templates++;
    const title = /^# (.*)$/m.exec(md)?.[1] ?? page;
    const dir = path.join(outDir, language, page);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), pageHtml({ language: picked.language, title, body: renderMarkdown(md) }));
  }
}

const links = languageCodes
  .map((l) => `<h2>${l}</h2><ul>${pages.map((p) => `<li><a href="${l}/${p}/">${p}</a></li>`).join('')}</ul>`)
  .join('\n');
fs.writeFileSync(path.join(outDir, 'index.html'), pageHtml({ language: 'en', title: resolvePerLanguage(app.displayName, 'en'), body: `<h1>${resolvePerLanguage(app.displayName, 'en')}</h1>\n${links}` }));

console.log(`Built ${languageCodes.length * pages.length} pages into legal-site/${app.slug}/ (${fallbacks} English fallbacks).`);
if (templates) console.warn(`${templates} pages still carry the "${TEMPLATE_MARKER}" marker: review the text and remove the marker line before deploying.`);
console.log(`Privacy URL in config: ${resolvePerLanguage(app.legal.privacyUrl, 'en')}`);
