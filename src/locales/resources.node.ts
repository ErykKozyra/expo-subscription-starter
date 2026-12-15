// Node/Jest twin of resources.ts.
import fs from 'node:fs';
import path from 'node:path';

import type { Json } from '@/lib/i18n/keys';

export const resources: Record<string, Json> = Object.fromEntries(
  fs
    .readdirSync(__dirname)
    .filter((f) => f.endsWith('.json'))
    .map((f) => [f.replace(/\.json$/, ''), JSON.parse(fs.readFileSync(path.join(__dirname, f), 'utf8')) as Json]),
);
