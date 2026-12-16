#!/usr/bin/env node
// Simple local CLI over backlog/tickets.json.
// Notice: this talks to the exact same underlying data as mcp-server/backlog-mcp.mjs,
// but costs 0 context tokens until the agent chooses to run it.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ticketsPath = join(dirname(fileURLToPath(import.meta.url)), "../backlog/tickets.json");
const loadTickets = () => JSON.parse(readFileSync(ticketsPath, "utf8"));

const args = process.argv.slice(2);
const cmd = args[0];

if (!cmd || cmd === "--help" || cmd === "-h") {
  console.log(`Usage:
  node scripts/backlog-cli.mjs list [--priority high|medium|low] [--status open|in-progress|done] [--overdue]
  node scripts/backlog-cli.mjs get <id>
  node scripts/backlog-cli.mjs stats`);
  process.exit(0);
}

const flag = (name) => {
  const idx = args.indexOf(name);
  return idx !== -1 ? args[idx + 1] : undefined;
};

if (cmd === "list") {
  let items = loadTickets();
  const priority = flag("--priority");
  const status = flag("--status");
  const overdue = args.includes("--overdue");
  const today = new Date().toISOString().slice(0, 10);

  if (priority) items = items.filter((t) => t.priority === priority);
  if (status) items = items.filter((t) => t.status === status);
  if (overdue) items = items.filter((t) => t.status !== "done" && t.dueDate < today);

  console.log(JSON.stringify(items, null, 2));
} else if (cmd === "get") {
  const id = args[1];
  const ticket = loadTickets().find((t) => t.id.toLowerCase() === String(id ?? "").toLowerCase());
  if (!ticket) {
    console.error(`Ticket not found: ${id}`);
    process.exit(1);
  }
  console.log(JSON.stringify(ticket, null, 2));
} else if (cmd === "stats") {
  const items = loadTickets();
  const byStatus = {};
  for (const t of items) byStatus[t.status] = (byStatus[t.status] ?? 0) + 1;
  console.log(JSON.stringify({ total: items.length, byStatus }, null, 2));
} else {
  console.error(`Unknown command: ${cmd}. Run with --help.`);
  process.exit(2);
}
