#!/usr/bin/env node
// Creates a clean, isolated, git-initialised run folder for a lab OUTSIDE this repository.
// Usage: node labs/_shared/scripts/start-lab.mjs <lab> [variant] [--no-install]
//   <lab>      folder name or numeric prefix, e.g. 02-permissions or 02
//   [variant]  required only for labs that define variants (see lab.json)
import { spawnSync } from "node:child_process";
import { constants, copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const labsRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const args = process.argv.slice(2);
const noInstall = args.includes("--no-install");
const [labArg, variant] = args.filter((a) => !a.startsWith("--"));

const fail = (msg) => {
  console.error(`\n✗ ${msg}\n`);
  process.exit(1);
};

const labNames = readdirSync(labsRoot).filter((n) => /^\d\d-/.test(n));
if (!labArg) fail(`Usage: start-lab <lab> [variant]\n  Labs: ${labNames.join(", ")}`);
const lab = labNames.find((n) => n === labArg || n.startsWith(`${labArg}-`));
if (!lab) fail(`Unknown lab "${labArg}". Available: ${labNames.join(", ")}`);

const labDir = join(labsRoot, lab);
const config = JSON.parse(readFileSync(join(labDir, "lab.json"), "utf8"));
const variants = config.variants ?? [];
if (variants.length && !variants.includes(variant)) {
  fail(`Lab ${lab} needs a variant: ${variants.join(" | ")}\n  Example: start-lab ${lab} ${variants[0]}`);
}
if (!variants.length && variant) fail(`Lab ${lab} has no variants.`);

const base = process.env.HARNESS_LABS_DIR ?? join(homedir(), "harness-labs");
const labBase = join(base, lab);
mkdirSync(labBase, { recursive: true });

const prefix = variant ?? "run";
let runNumber = readdirSync(labBase).reduce((highest, name) => {
  if (!name.startsWith(`${prefix}-`)) return highest;
  const suffix = name.slice(prefix.length + 1);
  const number = Number(suffix);
  return /^\d+$/.test(suffix) && Number.isSafeInteger(number) ? Math.max(highest, number) : highest;
}, 0) + 1;
let runDir;
for (;;) {
  runDir = join(labBase, `${prefix}-${runNumber}`);
  try {
    mkdirSync(runDir);
    break;
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    runNumber += 1;
  }
}

const copy = (from) => {
  if (!existsSync(from)) return;
  cpSync(from, runDir, {
    recursive: true,
    filter: (src) => !/(^|[\\/])(node_modules|data|\.DS_Store|\.gitkeep)$/.test(src),
  });
};

if (config.app) copy(join(labsRoot, "_shared/app"));
copy(join(labDir, "workspace"));
if (variant) copy(join(labDir, "variants", variant));
cpSync(join(labsRoot, ".gitattributes"), join(runDir, ".gitattributes"));

const evidence = join(labBase, "evidence-log.md");
if (!existsSync(evidence)) {
  cpSync(join(labsRoot, "_shared/templates/evidence-log.md"), evidence);
}
const conclusion = join(base, "conclusion.md");
try {
  copyFileSync(join(labsRoot, "_shared/templates/conclusion.md"), conclusion, constants.COPYFILE_EXCL);
} catch (error) {
  if (error.code !== "EEXIST") throw error;
}

// Only npm needs a shell on Windows; git arguments must not be split by cmd.exe.
const run = (cmd, cmdArgs) =>
  spawnSync(cmd, cmdArgs, { cwd: runDir, stdio: "inherit", shell: process.platform === "win32" && cmd === "npm" });
const runOrFail = (cmd, cmdArgs, message) => {
  const result = run(cmd, cmdArgs);
  if (result.error) fail(`${message}: ${result.error.message}`);
  if (result.status !== 0) fail(`${message} (exit status ${result.status ?? "unknown"}).`);
};

// Install first so package-lock.json is part of the initial commit and not a stray change.
if (!noInstall && existsSync(join(runDir, "package.json"))) {
  console.log("Installing dependencies (npm install)...");
  runOrFail(
    "npm",
    ["install", "--no-audit", "--no-fund", "--loglevel=error"],
    "npm install failed. Fix the network/registry problem and run it manually in the run folder",
  );
}

runOrFail("git", ["init", "-q", "-b", "main"], "Could not initialize the lab repository");
runOrFail("git", ["add", "-A"], "Could not stage the initial lab state");
runOrFail(
  "git",
  ["-c", "user.name=lab", "-c", "user.email=lab@example.invalid", "commit", "-q", "-m", "Initial lab state"],
  "Could not commit the initial lab state",
);

// Files layered on after the initial commit show up as uncommitted changes.
copy(join(labDir, "after-commit"));

const verify = join(labDir, "checks/verify.mjs");
console.log(`
✓ Lab ready: ${lab}${variant ? ` (${variant})` : ""}
  Run folder:    ${runDir}
  Evidence log:  ${evidence}
  Conclusion:    ${conclusion}

Next:
  cd "${runDir}"
  claude
${existsSync(verify) ? `\nWhen you are done, check the result independently of the agent:\n  node "${verify}" "${runDir}"\n` : ""}
Open the lab README and follow the steps: ${join(labDir, "README.md")}
`);
