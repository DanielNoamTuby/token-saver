# token-saver

[![check](https://github.com/DanielNoamTuby/token-saver/actions/workflows/check.yml/badge.svg)](https://github.com/DanielNoamTuby/token-saver/actions/workflows/check.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**One instruction file that makes any coding agent cheaper to run, without making its work worse.**

Agents burn most of their budget re-reading context they already have. `token-saver` teaches them to stop: same verified result, fewer input tokens, fewer tool round-trips, fewer messages.

## What it changes

| Without it | With it |
|---|---|
| Reads a 2,000-line file to edit 10 lines | Greps for the symbol, reads only that range |
| Re-reads a file right after a successful edit | Trusts the edit result |
| Takes screenshots or dumps the DOM to read text | Uses the CLI or API first, UI last |
| Polls a slow job every 30 seconds | Waits once, or checks once per wake-up |
| Spawns subagents for single lookups, in parallel | Delegates only when it saves context, one at a time, on the cheapest capable model |
| Announces the plan, does it, then repeats it | Does it, then reports the one to three findings that matter |

It is not a "be brief at any cost" prompt. It says where to **spend freely** too: reading code you are about to change, verification the task requires, reading a diff before merging.

## work-manager

A second rule set for big jobs: the agent acts as a manager, splits a backlog into independent tasks, gives each its own sub-agent on the cheapest model that can do it, asks you before each one starts, checks every result against the diff and tests instead of trusting the report, merges one branch at a time, and reports one line per task. It follows token-saver throughout and works with any agent that can start sub-agents or drive another agent's CLI.

## Install

Pick your agent, copy one file.

| Agent | File to copy | Where |
|---|---|---|
| Claude Code | `skills/token-saver/`, `skills/work-manager/` | `~/.claude/skills/` |
| Codex, Copilot agent, Jules, Aider, Zed, others reading `AGENTS.md` | `AGENTS.md` (both rule sets) | project root |
| Cursor | `.cursor/rules/token-saver.mdc`, `work-manager.mdc` | `.cursor/rules/` |
| GitHub Copilot | `.github/copilot-instructions.md` (both rule sets) | `.github/` |
| Windsurf | `.windsurf/rules/token-saver.md`, `work-manager.md` | `.windsurf/rules/` |
| Gemini CLI | `GEMINI.md` (both rule sets) | project root |
| Anything else | `src/token-saver.md`, `src/work-manager.md` | paste into the system prompt or rules |

Claude Code one-liner:

```bash
git clone https://github.com/DanielNoamTuby/token-saver && cp -r token-saver/skills/* ~/.claude/skills/
```

## How it is built

`src/token-saver.md` and `src/work-manager.md` are the only files to edit. `npm run build` regenerates every agent-specific file from it, and CI fails if they drift. See [CONTRIBUTING](CONTRIBUTING.md).

## License

MIT, see [LICENSE](LICENSE).
