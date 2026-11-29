// Generates every agent-specific file from the neutral sources in src/.
// `node scripts/build.mjs --check` fails if any generated file is out of date (used by CI).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname } from "node:path";

const check = process.argv.includes("--check");
const read = (path) => readFileSync(path, "utf8").replace(/\r\n/g, "\n");

const skills = [
  {
    name: "token-saver",
    body: read("src/token-saver.md"),
    desc: 'Cost-and-context discipline for any session: reach the same verified result with fewer input tokens, fewer tool round-trips and fewer messages. Use when the user says "save tokens", "be cost effective", "keep it cheap", or starts a long multi-step session where cost compounds.',
    alwaysOn: true,
  },
  {
    name: "work-manager",
    body: read("src/work-manager.md"),
    desc: 'Run a big piece of work as a manager: split it into independent tasks, give each its own sub-agent with the best-fit model, check what comes back, merge, and report. Use when the user says "manage this", "use sub-agents", "keep going until it\'s ready", "run the rest of the list", or hands over a backlog with several tasks. Follows token-saver throughout.',
    alwaysOn: false,
  },
];

const files = {};
for (const s of skills) {
  // Skill folder format (Claude Code and other agents that read SKILL.md)
  files[`skills/${s.name}/SKILL.md`] = `---\nname: ${s.name}\ndescription: ${s.desc}\n---\n\n${s.body}`;
  // Cursor and Windsurf load a rule on demand from its description when it is not always on
  files[`.cursor/rules/${s.name}.mdc`] =
    `---\ndescription: ${s.desc}\nalwaysApply: ${s.alwaysOn}\n---\n\n${s.body}`;
  files[`.windsurf/rules/${s.name}.md`] = s.alwaysOn
    ? `---\ntrigger: always_on\n---\n\n${s.body}`
    : `---\ntrigger: model_decision\ndescription: ${s.desc}\n---\n\n${s.body}`;
}

// Single-file agents (AGENTS.md readers, Gemini CLI, Copilot): one file holds every rule set,
// each on-demand one prefixed with when to use it.
const combined = skills
  .map((s) => (s.alwaysOn ? s.body : `> **When to use:** ${s.desc}\n\n${s.body}`))
  .join("\n---\n\n");
for (const path of ["AGENTS.md", "CLAUDE.md", "GEMINI.md", ".github/copilot-instructions.md"]) {
  files[path] = combined;
}

let stale = 0;
for (const [path, text] of Object.entries(files)) {
  if (check) {
    const current = existsSync(path) ? read(path) : null;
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
