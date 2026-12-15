// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['src/lib/i18n/generated/*', 'dist/*', 'build/*', 'legal-site/*', 'ios/*', 'android/*', 'src/db/migrations/*', '.expo/*', 'supabase/functions/*'],
  },
  {
    // Underscore-prefixed names are intentionally unused (zustand partialize destructuring).
    rules: { '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }] },
  },
]);
