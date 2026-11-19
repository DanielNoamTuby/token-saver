# Contributing

1. Edit only `src/token-saver.md`. Every other instruction file is generated.
2. Run `npm run build` to regenerate them, and commit the result.
3. `npm run check` (also run in CI) fails if a generated file is out of date.

Keep rules agent-neutral: no vendor, model or tool names. A rule earns its place if it measurably cuts tokens or round-trips without making the result less correct.

To support another agent, add its file format to `scripts/build.mjs` and a row to the README table.
