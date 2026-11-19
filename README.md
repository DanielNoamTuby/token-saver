# token-saver

Agent-agnostic cost-and-context discipline: reach the same verified result with fewer input tokens, fewer tool round-trips and fewer messages. It works with any coding agent that reads instruction files.

It covers where the cost actually goes (input re-sent every turn), locating with grep before reading ranges, picking the cheapest surface that answers the question, not re-verifying what a tool already confirmed, never polling slow jobs, and when delegating to a subagent saves versus loses.

## Use it with your agent

| Agent | How |
|---|---|
| Claude Code | Copy `skills/token-saver/` to `~/.claude/skills/`, or drop `CLAUDE.md` in a project |
| Codex, Copilot agent, Jules, Aider, Zed, Windsurf, others reading `AGENTS.md` | Copy `AGENTS.md` into your project root |
| Cursor | Copy `.cursor/rules/token-saver.mdc` into your project |
| GitHub Copilot | Copy `.github/copilot-instructions.md` |
| Windsurf | Copy `.windsurf/rules/token-saver.md` |
| Gemini CLI | Copy `GEMINI.md` |
| Anything else | Paste `src/token-saver.md` into the agent's system prompt or rules |

## Editing

`src/token-saver.md` is the single source. After changing it, run `node scripts/build.mjs` to regenerate every agent-specific file.

## License

MIT, see [LICENSE](LICENSE).
