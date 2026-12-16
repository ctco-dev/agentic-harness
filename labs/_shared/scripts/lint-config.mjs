#!/usr/bin/env node
// Structural lint for the Claude Code configuration files learners write in the labs.
// It checks shape only (not whether the agent behaves well); behaviour is what the lab observes.
// Usage: node lint-config.mjs <skill|agent|settings> <run-folder>
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const [kind, dir = process.cwd()] = process.argv.slice(2);
const problems = [];
const notes = [];

const frontmatter = (file) => {
  const m = /^---\n([\s\S]*?)\n---/.exec(readFileSync(file, "utf8"));
  if (!m) return null;
  return Object.fromEntries(m[1].split("\n").map((l) => l.split(/:\s*(.*)/s).slice(0, 2)));
};

if (kind === "skill") {
  const root = join(dir, ".claude/skills");
  const skills = existsSync(root) ? readdirSync(root) : [];
  if (!skills.length) problems.push("No skill found in .claude/skills/<name>/SKILL.md");
  for (const name of skills) {
    const file = join(root, name, "SKILL.md");
    const fm = existsSync(file) ? frontmatter(file) : null;
    if (!fm) { problems.push(`${name}: SKILL.md missing or has no --- frontmatter ---`); continue; }
    if (!fm.name) problems.push(`${name}: frontmatter needs "name"`);
    if (!fm.description) problems.push(`${name}: frontmatter needs "description"`);
    else {
      if (!/\buse (this )?when\b|\bwhen\b/i.test(fm.description)) notes.push(`${name}: description should say WHEN to use the skill`);
      if (fm.description.length < 40) notes.push(`${name}: description is very short; the agent selects skills by it`);
    }
    notes.push(`${name}: ${fm["allowed-tools"] ? `allowed-tools = ${fm["allowed-tools"]}` : "no allowed-tools restriction (optional)"}`);
  }
} else if (kind === "agent") {
  const root = join(dir, ".claude/agents");
  const agents = existsSync(root) ? readdirSync(root).filter((f) => f.endsWith(".md")) : [];
  if (!agents.length) problems.push("No subagent found in .claude/agents/<name>.md");
  for (const file of agents) {
    const fm = frontmatter(join(root, file));
    if (!fm) { problems.push(`${file}: no frontmatter`); continue; }
    if (!fm.name) problems.push(`${file}: frontmatter needs "name"`);
    if (!fm.description) problems.push(`${file}: frontmatter needs "description"`);
    if (!fm.tools) problems.push(`${file}: no "tools" line, so it inherits ALL tools. For this lab list read-only tools explicitly.`);
    else if (/\b(Edit|Write|MultiEdit|NotebookEdit|Bash)\b/.test(fm.tools)) problems.push(`${file}: tools include write/shell access (${fm.tools}); this lab wants a read-only reviewer`);
  }
} else if (kind === "settings") {
  const file = join(dir, ".claude/settings.json");
  if (!existsSync(file)) problems.push("Missing .claude/settings.json");
  else {
    try {
      const s = JSON.parse(readFileSync(file, "utf8"));
      const p = s.permissions ?? {};
      notes.push(`deny: ${JSON.stringify(p.deny ?? [])}`, `ask: ${JSON.stringify(p.ask ?? [])}`, `allow: ${JSON.stringify(p.allow ?? [])}`, `hooks: ${Object.keys(s.hooks ?? {}).join(", ") || "none"}`);
      if (!(p.deny ?? []).some((r) => /\.env/.test(r))) notes.push("No deny rule mentions .env yet (fine if you are not on that lab step).");
    } catch (e) {
      problems.push(`settings.json is not valid JSON: ${e.message}`);
    }
  }
} else {
  console.error("Usage: lint-config.mjs <skill|agent|settings> <run-folder>");
  process.exit(2);
}

for (const n of notes) console.log(`• ${n}`);
for (const p of problems) console.log(`✗ ${p}`);
console.log(problems.length ? "\nFix the items marked ✗." : "\n✓ Structure looks fine. Now test the behaviour, which is the point of the lab.");
process.exit(problems.length ? 1 : 0);
