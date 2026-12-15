# Contributing

## Run it

You need a Mac with Xcode 27, Node 24.8 or newer and pnpm 12.

```bash
pnpm install
pnpm ios
```

No API keys are needed. Conventions for code, `testID`s and translations are in [AGENTS.md](AGENTS.md).

## Before you open a pull request

- Run `pnpm check`. It must pass. CI runs the same command.
- If you changed a screen or a flow, also run `pnpm e2e:build:ios` and `pnpm e2e:gate`.
- Every new or changed string goes into every `src/locales/<language>.json` in the same commit, translated. `pnpm i18n:check` fails otherwise.
- Keep pull requests small and about one thing.

## Bugs

Open an issue with the bug report template. For security problems, see [SECURITY.md](SECURITY.md).
