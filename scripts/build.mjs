// Generates every agent-specific file from the one neutral source, src/token-saver.md.
// `node scripts/build.mjs --check` fails if any generated file is out of date (used by CI).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname } from "node:path";

const check = process.argv.includes("--check");
const body = readFileSync("src/token-saver.md", "utf8").replace(/\r\n/g, "\n");
const desc =
  'Cost-and-context discipline for any session: reach the same verified result with fewer input tokens, fewer tool round-trips and fewer messages. Use when the user says "save tokens", "be cost effective", "keep it cheap", or starts a long multi-step session where cost compounds.';

const files = {
  // Skill folder format (Claude Code and other agents that read SKILL.md)
  "skills/token-saver/SKILL.md": `---\nname: token-saver\ndescription: ${desc}\n---\n\n${body}`,
  // AGENTS.md: Codex, Copilot agent, Cursor, Windsurf, Jules, Aider, Zed and others
  "AGENTS.md": body,
  "CLAUDE.md": body,
  "GEMINI.md": body,
  ".cursor/rules/token-saver.mdc": `---\ndescription: ${desc}\nalwaysApply: true\n---\n\n${body}`,
  ".github/copilot-instructions.md": body,
  ".windsurf/rules/token-saver.md": `---\ntrigger: always_on\n---\n\n${body}`,
};

let stale = 0;
for (const [path, text] of Object.entries(files)) {
  if (check) {
    const current = existsSync(path) ? readFileSync(path, "utf8").replace(/\r\n/g, "\n") : null;
    if (current !== text) {
      console.error(`out of date: ${path}`);
      stale++;
    }
  } else {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
  }
}
if (check && stale) {
  console.error("Run `node scripts/build.mjs` and commit the result.");
  process.exit(1);
}
console.log(check ? "all generated files are up to date" : "built");
