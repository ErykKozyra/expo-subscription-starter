@AGENTS.md

## Claude Code only

- `.claude/settings.json` enables the official Expo plugin and turns off commit and PR attribution.
- Subagents in `.claude/agents/`: `opus-engineer` for hard or stuck work (native build errors, config plugins, auth and RLS code), `opus-reviewer` for a read-only review of a diff.
