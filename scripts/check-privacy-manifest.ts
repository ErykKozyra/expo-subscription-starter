// Every required-reason API that an installed package declares in its own PrivacyInfo.xcprivacy
// must also be in our app manifest (src/config/privacy-manifest.ts). Apple does not reliably
// aggregate the files of static pods (docs.expo.dev/guides/apple-privacy), so we copy them.
// Sentry's Cocoa SDK ships inside an xcframework that is not in node_modules, so its reasons are listed here.
import { execSync } from 'node:child_process';
import fs from 'node:fs';

import { privacyManifests } from '../src/config/privacy-manifest';

// Verified on 2026-11-28 against the files in ios/Pods after a prebuild and the Sentry xcframework cache.
// MMKVCore 2.4.0 (react-native-mmkv 4.3) ships no PrivacyInfo.xcprivacy; its file access is covered by the
// FileTimestamp and DiskSpace reasons we declare anyway.
const external: Record<string, Record<string, string[]>> = {
  'sentry-cocoa 9.29.3': {
    NSPrivacyAccessedAPICategoryUserDefaults: ['CA92.1'],
    NSPrivacyAccessedAPICategorySystemBootTime: ['35F9.1'],
    NSPrivacyAccessedAPICategoryFileTimestamp: ['C617.1'],
  },
  'RevenueCat 5 (RNPurchases pods)': {
    NSPrivacyAccessedAPICategoryUserDefaults: ['CA92.1'],
  },
};

type Declared = Record<string, Record<string, string[]>>; // source -> category -> reasons

function parse(xml: string): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const block of xml.split('<dict>')) {
    const type = /<key>NSPrivacyAccessedAPIType<\/key>\s*<string>([^<]+)<\/string>/.exec(block)?.[1];
    if (!type) continue;
    const reasons = /<key>NSPrivacyAccessedAPITypeReasons<\/key>\s*<array>([\s\S]*?)<\/array>/.exec(block)?.[1] ?? '';
    (out[type] ??= []).push(...[...reasons.matchAll(/<string>([^<]+)<\/string>/g)].map((m) => m[1]));
  }
  return out;
}

const files = execSync('find node_modules/.pnpm -name PrivacyInfo.xcprivacy -not -path "*/Pods/*"', { encoding: 'utf8', maxBuffer: 1 << 24 })
  .split('\n')
  .filter(Boolean);

const declared: Declared = { ...external };
for (const file of files) {
  const source = /node_modules\/((?:@[^/]+\/)?[^/]+)\/(?:ios|React|ReactCommon|third-party-podspecs)/.exec(file)?.[1] ?? file;
  // A package can ship several files (react-native has six): merge them instead of overwriting.
  for (const [category, reasons] of Object.entries(parse(fs.readFileSync(file, 'utf8')))) {
    ((declared[source] ??= {})[category] ??= []).push(...reasons);
  }
}

const ours = new Map(privacyManifests.NSPrivacyAccessedAPITypes.map((t) => [t.NSPrivacyAccessedAPIType, new Set(t.NSPrivacyAccessedAPITypeReasons)]));
let failures = 0;
for (const [source, categories] of Object.entries(declared)) {
  for (const [category, reasons] of Object.entries(categories)) {
    for (const reason of reasons) {
      if (!ours.get(category)?.has(reason)) {
        console.error(`✗ ${source} declares ${category} ${reason}, missing in src/config/privacy-manifest.ts`);
        failures++;
      }
    }
  }
}
console.log(`${Object.keys(declared).length} sources checked, ${failures} missing.`);
process.exit(failures ? 1 : 0);
