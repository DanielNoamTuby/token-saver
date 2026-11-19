# token-saver

A Claude Code skill for cost-and-context discipline: reach the same verified result with fewer input tokens, fewer tool round-trips and fewer messages.

It covers where the cost actually goes (input re-sent every turn), locating with grep before reading ranges, picking the cheapest surface that answers the question, not re-verifying what a tool already confirmed, never polling slow jobs, and when delegating to a subagent saves versus loses.

## Install

Copy the skill folder into your Claude skills directory:

```bash
cp -r skills/token-saver ~/.claude/skills/
```

Then ask Claude to "save tokens" or "keep it cheap", or let it trigger on long multi-step sessions.

## License

MIT, see [LICENSE](LICENSE).
