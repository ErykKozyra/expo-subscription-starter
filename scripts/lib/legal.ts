// Legal page rendering. Pure functions, tested in scripts/__tests__/legal.test.ts.
import { app, features, resolvePerLanguage, sourceLanguage, type Language } from '../../src/config/app';

export const PAGES = ['privacy', 'business-info', 'account-deletion', 'support'] as const;
export const TEMPLATE_MARKER = 'TEMPLATE, review before publishing';

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function inline(text: string): string {
  return escapeHtml(text)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2">$1</a>');
}

/** Headings, paragraphs (newline becomes a line break), bullet lists, block quotes, bold and links. */
export function renderMarkdown(md: string): string {
  const out: string[] = [];
  for (const block of md.trim().split(/\n{2,}/)) {
    const lines = block.split('\n');
    const heading = /^(#{1,3}) (.*)$/.exec(lines[0]);
    if (heading && lines.length === 1) out.push(`<h${heading[1].length}>${inline(heading[2])}</h${heading[1].length}>`);
    else if (lines.every((l) => l.startsWith('- '))) out.push(`<ul>${lines.map((l) => `<li>${inline(l.slice(2))}</li>`).join('')}</ul>`);
    else if (lines.every((l) => l.startsWith('> '))) out.push(`<blockquote>${lines.map((l) => inline(l.slice(2))).join('<br>')}</blockquote>`);
    else out.push(`<p>${lines.map(inline).join('<br>')}</p>`);
  }
  return out.join('\n');
}

export function templateVars(language: Language): Record<string, string> {
  const b = app.legal.businessInfo;
  return {
    appName: resolvePerLanguage(app.displayName, language),
    businessName: b.name,
    businessAddress: b.address.join('\n'),
    businessAddressInline: b.address.join(', '),
    businessEmail: b.email,
    vatId: b.vatId,
    legalForm: b.legalForm,
    representedBy: b.representedBy,
    register: b.register,
    phone: b.phone,
    supervisoryAuthority: b.supervisoryAuthority,
    websiteHost: b.websiteHost,
    representative: b.representative,
    dataProtectionOfficer: b.dataProtectionOfficer,
    supportEmail: app.supportEmail,
    accountDeletionUrl: resolvePerLanguage(app.legal.accountDeletionUrl, language),
  };
}

/** What the app really does with the current config, for {{#if name}} blocks. */
export function templateFlags(): Record<string, boolean> {
  const mode = app.privacy.consentMode;
  const updates = Boolean(app.easProjectId); // EAS Update is on once `eas init` wrote the project id (app.config.ts)
  return {
    auth: features.auth,
    remotePush: features.remotePush,
    analytics: features.analytics,
    crashReports: features.crashReporting,
    optIn: mode === 'optIn',
    optOut: mode === 'optOut',
    consentNone: mode === 'none',
    // Settings, Privacy has switches (same rule as PrivacySection).
    privacySwitches: mode !== 'none' && (features.analytics || features.crashReporting),
    updates,
    expo: updates || features.remotePush,
  };
}

const TAG_LINE = /^[ \t]*(\{\{#if !?\w+\}\}|\{\{\/if\}\})[ \t]*\n/gm;
const IF_BLOCK = /\{\{#if (!?)(\w+)\}\}((?:(?!\{\{#if )[\s\S])*?)\{\{\/if\}\}/;

/**
 * `{{#if name}}...{{/if}}` keeps its body when the flag is on or the variable is not empty (`!name` inverts).
 * Blocks nest and work inline; a tag alone on its line takes its line break with it.
 * Then `{{name}}` is replaced. An unknown name is an error so a typo never ships.
 */
export function fillTemplate(text: string, vars: Record<string, string>, flags: Record<string, boolean> = {}): string {
  let out = text.replace(TAG_LINE, '$1');
  for (let m = IF_BLOCK.exec(out); m; m = IF_BLOCK.exec(out)) {
    const [block, not, name, body] = m;
    if (!(name in flags) && !(name in vars)) throw new Error(`Unknown legal template condition {{#if ${not}${name}}}`);
    const on = name in flags ? flags[name] : vars[name].trim() !== '';
    out = out.slice(0, m.index) + (on !== (not === '!') ? body : '') + out.slice(m.index + block.length);
  }
  if (/\{\{[#/]/.test(out)) throw new Error('Unbalanced {{#if}} block in a legal template');
  return out.replace(/\{\{(\w+)\}\}/g, (_, name: string) => {
    if (!(name in vars)) throw new Error(`Unknown legal template variable {{${name}}}`);
    return vars[name];
  });
}

/** The page in the language, or the English source when the language has no such file. */
export function pickPage(files: Record<string, string>, language: Language, page: string): { language: Language; text: string } | null {
  const own = files[`${language}/${page}.md`];
  if (own !== undefined) return { language, text: own };
  const source = files[`${sourceLanguage}/${page}.md`];
  return source === undefined ? null : { language: sourceLanguage, text: source };
}

export function pageHtml(input: { language: Language; title: string; body: string }): string {
  return `<!doctype html>
<html lang="${input.language}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(input.title)}</title>
<style>
:root { color-scheme: light dark; }
body { font: 16px/1.6 -apple-system, system-ui, sans-serif; max-width: 42rem; margin: 0 auto; padding: 1.5rem 1rem 4rem; }
h1 { font-size: 1.6rem; } h2 { font-size: 1.2rem; margin-top: 2rem; }
blockquote { margin: 1rem 0; padding: .5rem 1rem; border-inline-start: 4px solid #c33; background: rgba(200,50,50,.08); }
a { color: inherit; }
</style>
</head>
<body>
${input.body}
</body>
</html>
`;
}
