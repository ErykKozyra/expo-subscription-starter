# Third-party notices

This repository is released under the MIT License (see [LICENSE](LICENSE)). A few files in it come from other open source projects. Their notices are below.

Packages installed by `pnpm install` are not part of this repository. They keep their own licenses, and an app you ship from this starter carries their notices. `pnpm licenses list --prod` prints them.

## e2e skill

- Files: `.claude/skills/e2e/` (also reachable through `.agents/skills/e2e`).
- Source: the `e2e` npm package, <https://e2e.com>. Its init command copied the files. They are unchanged.
- License: Apache License 2.0. The license text is in `.claude/skills/e2e/LICENSE` and the notice in `.claude/skills/e2e/NOTICE`.
- Copyright 2026 TesterArmy, Inc.

## React Native Reusables

- Files: the components in `src/components/ui/`, adapted for this starter.
- Source: <https://github.com/founded-labs/react-native-reusables>, which ports shadcn/ui (<https://github.com/shadcn-ui/ui>) to React Native.
- License: MIT.
- Copyright (c) 2025 Founded Labs. Copyright (c) 2023 shadcn.

## Expo

- Files: the project scaffold created by `create-expo-app` and the Expo section of `AGENTS.md`.
- Source: <https://github.com/expo/expo>.
- License: MIT.
- Copyright (c) 2015-present 650 Industries, Inc. (aka Expo).

## Website fonts

- Files: `site/public/fonts/albert-sans-latin-wght-normal.woff2` and `site/public/fonts/geist-mono-latin-wght-normal.woff2`. They are used by the project website only, not by the app.
- Albert Sans: Copyright 2021 The Albert Sans Project Authors (<https://github.com/usted/Albert-Sans>).
- Geist Mono: Copyright 2024 The Geist Project Authors (<https://github.com/vercel/geist-font>).
- License: SIL Open Font License 1.1. The full text is next to the fonts: `site/public/fonts/OFL-Albert-Sans.txt` and `site/public/fonts/OFL-Geist-Mono.txt`.

## MIT License text

The MIT-licensed items above are used under these terms:

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Trademarks

Apple, App Store, iPhone and TestFlight are trademarks of Apple Inc. Expo is a trademark of 650 Industries, Inc. RevenueCat, Supabase, Sentry and TelemetryDeck are trademarks of their owners. This project uses the names only to say what it works with. It is not affiliated with or endorsed by any of them.
