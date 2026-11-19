// Generates every agent-specific file from the one neutral source, src/token-saver.md.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const body = readFileSync("src/token-saver.md", "utf8");
const desc =
  'Cost-and-context discipline for any session: reach the same verified result with fewer input tokens, fewer tool round-trips and fewer messages. Use when the user says "save tokens", "be cost effective", "keep it cheap", or starts a long multi-step session where cost compounds.';
const write = (path, text) => {
  mkdirSync(path.split("/").slice(0, -1).join("/") || ".", { recursive: true });
  writeFileSync(path, text);
};

// Skill format (Claude Code, and other agents that read SKILL.md folders)
write("skills/token-saver/SKILL.md", `---\nname: token-saver\ndescription: ${desc}\n---\n\n${body}`);
// AGENTS.md: Codex, Cursor, Copilot, Windsurf, Jules, Aider, Zed and others
write("AGENTS.md", body);
// Claude Code project memory, Gemini CLI
write("CLAUDE.md", body);
write("GEMINI.md", body);
// Cursor rule
write(".cursor/rules/token-saver.mdc", `---\ndescription: ${desc}\nalwaysApply: true\n---\n\n${body}`);
// GitHub Copilot
write(".github/copilot-instructions.md", body);
// Windsurf
write(".windsurf/rules/token-saver.md", `---\ntrigger: always_on\n---\n\n${body}`);
console.log("built");
