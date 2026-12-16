#!/usr/bin/env node
// Local zero-dependency MCP server over stdio (JSON-RPC 2.0, newline-delimited).
//
// Notice the two distinct layers below — this is the difference between an API and MCP:
//   1. Underlying API / data layer: plain functions that read/write backlog/tickets.json.
//   2. MCP protocol adapter: exposes those functions to an AI client via tools/list + tools/call.
import { appendFileSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const ticketsPath = join(rootDir, "backlog/tickets.json");
const auditLogPath = join(rootDir, "backlog/audit-comments.log");

// ============================================================================
// 1. UNDERLYING API / DATA LAYER
//    In a real system this would be HTTP calls to Jira, GitHub, or your service.
// ============================================================================
function loadTickets() {
  return JSON.parse(readFileSync(ticketsPath, "utf8"));
}

function apiListTickets({ priority, status, owner, overdue } = {}) {
  let items = loadTickets();
  const today = new Date().toISOString().slice(0, 10);
  if (priority) items = items.filter((t) => t.priority === priority);
  if (status) items = items.filter((t) => t.status === status);
  if (owner) items = items.filter((t) => t.owner === owner);
  if (overdue) items = items.filter((t) => t.status !== "done" && t.dueDate < today);
  return items;
}

function apiGetTicket(id) {
  return loadTickets().find((t) => t.id.toLowerCase() === String(id ?? "").toLowerCase()) ?? null;
}

function apiSearchTickets(query) {
  const q = String(query ?? "").toLowerCase();
  return loadTickets().filter(
    (t) => t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q),
  );
}

function apiAddComment(id, body) {
  const entry = `[${new Date().toISOString()}] ticket=${id} body=${JSON.stringify(body)}\n`;
  appendFileSync(auditLogPath, entry, "utf8");
  return { ok: true, ticketId: id, loggedTo: "backlog/audit-comments.log" };
}

// ============================================================================
// 2. MCP PROTOCOL ADAPTER (tools/list schemas + tools/call dispatch)
//    Real enterprise MCP servers often expose 20-50+ tools like the ones below.
//    Every tool schema here is advertised to the client and consumes context.
// ============================================================================
const CORE_TOOLS = [
  {
    name: "backlog_list_tickets",
    description:
      "List backlog tickets with optional filters for priority, workflow status, owner handle, and overdue flag. Returns full ticket objects including descriptions and comments.",
    inputSchema: {
      type: "object",
      properties: {
        priority: { type: "string", enum: ["high", "medium", "low"], description: "Filter by priority level." },
        status: { type: "string", enum: ["open", "in-progress", "done"], description: "Filter by workflow status." },
        owner: { type: "string", description: "Filter by assignee handle (e.g. alice, bob, carol)." },
        overdue: { type: "boolean", description: "When true, return only non-done tickets whose dueDate is in the past." },
      },
    },
  },
  {
    name: "backlog_get_ticket",
    description: "Fetch a single backlog ticket by its identifier (e.g. TB-101), including full description, labels, due date, and comment thread.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: "Ticket identifier such as TB-101." },
      },
      required: ["id"],
    },
  },
  {
    name: "backlog_search_tickets",
    description: "Full-text substring search across ticket titles and descriptions in the local backlog.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Case-insensitive search query." },
        includeArchived: { type: "boolean", description: "Include archived tickets when true." },
      },
      required: ["query"],
    },
  },
  {
    name: "backlog_list_owners",
    description: "Return the distinct list of ticket owners along with their open and completed ticket counts.",
    inputSchema: {
      type: "object",
      properties: {
        includeInactive: { type: "boolean", description: "Include owners with zero open tickets." },
      },
    },
  },
  {
    name: "backlog_get_stats",
    description: "Return aggregate backlog statistics broken down by status, priority, and overdue count.",
    inputSchema: {
      type: "object",
      properties: {
        groupBy: { type: "string", enum: ["status", "priority", "owner"], description: "Optional primary grouping dimension." },
      },
    },
  },
  {
    name: "backlog_add_comment",
    description: "Append a comment to a backlog ticket. Writes to backlog/audit-comments.log (side-effecting write tool).",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: "Target ticket identifier such as TB-104." },
        body: { type: "string", description: "Comment text to record on the ticket." },
        visibility: { type: "string", enum: ["internal", "public"], description: "Comment visibility scope." },
      },
      required: ["id", "body"],
    },
  },
];

// Additional read-only tools typical of an enterprise tracker MCP (Jira/Linear/GitHub).
// Included so learners can measure realistic tool-schema overhead in /context.
const ENTERPRISE_SURFACE_TOOLS = [
  ["backlog_list_sprints", "List active, planned, and closed sprints with start dates, end dates, and sprint goals.", ["boardId", "state", "limit"]],
  ["backlog_get_sprint_velocity", "Compute rolling story-point velocity and commitment accuracy across recent closed sprints.", ["boardId", "windowSize", "includeCarryover"]],
  ["backlog_list_labels", "List all configured backlog labels, colour codes, and usage counts across active projects.", ["projectKey", "prefix", "includeUnused"]],
  ["backlog_list_epics", "List epics with target quarters, executive sponsors, and rollup completion percentages.", ["projectKey", "quarter", "status"]],
  ["backlog_get_epic_progress", "Fetch child ticket counts, blocked dependencies, and projected completion date for an epic.", ["epicId", "includeSubtasks", "timezone"]],
  ["backlog_list_milestones", "List release milestones, freeze dates, and readiness checklists for a workspace.", ["workspaceId", "onlyUpcoming", "limit"]],
  ["backlog_list_webhooks", "Inspect configured outbound webhook subscriptions, event filters, and recent delivery statuses.", ["workspaceId", "eventType", "activeOnly"]],
  ["backlog_get_sla_policy", "Return response-time and resolution-time SLA thresholds by customer tier and ticket priority.", ["tier", "priority", "businessHoursOnly"]],
  ["backlog_list_components", "List service components, default assignees, and owning engineering teams.", ["projectKey", "teamId", "includeDeprecated"]],
  ["backlog_list_releases", "List versioned releases, tag names, deployment environments, and linked ticket counts.", ["projectKey", "environment", "limit"]],
  ["backlog_get_release_notes", "Generate structured release notes grouped by feature, bugfix, and breaking change for a release.", ["releaseId", "format", "includeInternal"]],
  ["backlog_list_custom_fields", "Return custom field definitions, data types, validation rules, and allowed enum values.", ["projectKey", "issueType", "requiredOnly"]],
  ["backlog_list_workflows", "List workflow states, allowed transitions, and required transition validators for a project.", ["projectKey", "issueType", "includeConditions"]],
  ["backlog_get_board_columns", "Return Kanban/Scrum board column mappings, WIP limits, and swimlane grouping rules.", ["boardId", "includeWipViolations", "swimlane"]],
  ["backlog_list_watchers", "List users subscribed to notifications for a ticket or component.", ["ticketId", "includeTeams", "limit"]],
  ["backlog_get_audit_history", "Return chronological field-change history (actor, timestamp, old value, new value) for a ticket.", ["ticketId", "field", "since"]],
  ["backlog_list_saved_filters", "List shared JQL-style saved views and dashboard filters visible to the current workspace.", ["workspaceId", "owner", "favoritesOnly"]],
  ["backlog_list_teams", "List engineering teams, leads, on-call rotations, and default backlog queues.", ["organizationId", "includeMembers", "activeOnly"]],
  ["backlog_get_capacity_report", "Estimate remaining sprint capacity per team member accounting for PTO and recurring duties.", ["sprintId", "teamId", "unit"]],
  ["backlog_list_integrations", "List connected VCS, CI/CD, chat, and incident-management integrations and their sync status.", ["workspaceId", "category", "healthyOnly"]],
].map(([name, description, params]) => ({
  name,
  description,
  inputSchema: {
    type: "object",
    properties: Object.fromEntries(
      params.map((p) => [p, { type: "string", description: `Optional ${p} parameter for ${name}.` }]),
    ),
  },
}));

const ALL_TOOLS = [...CORE_TOOLS, ...ENTERPRISE_SURFACE_TOOLS];

function handleToolCall(name, args = {}) {
  switch (name) {
    case "backlog_list_tickets":
      return apiListTickets(args);
    case "backlog_get_ticket": {
      const ticket = apiGetTicket(args.id);
      return ticket ?? { error: `Ticket not found: ${args.id}` };
    }
    case "backlog_search_tickets":
      return apiSearchTickets(args.query);
    case "backlog_list_owners": {
      const counts = {};
      for (const t of loadTickets()) {
        counts[t.owner] ??= { open: 0, done: 0 };
        counts[t.owner][t.status === "done" ? "done" : "open"] += 1;
      }
      return counts;
    }
    case "backlog_get_stats": {
      const items = loadTickets();
      const today = new Date().toISOString().slice(0, 10);
      return {
        total: items.length,
        open: items.filter((t) => t.status !== "done").length,
        overdue: items.filter((t) => t.status !== "done" && t.dueDate < today).length,
      };
    }
    case "backlog_add_comment":
      return apiAddComment(args.id, args.body);
    default:
      if (ALL_TOOLS.some((t) => t.name === name)) {
        return { info: `Demo stub for ${name}; no records in local fixture.`, args };
      }
      return null;
  }
}

function send(msg) {
  process.stdout.write(`${JSON.stringify(msg)}\n`);
}

const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let req;
  try {
    req = JSON.parse(trimmed);
  } catch {
    return;
  }

  // Notifications have no id and expect no response.
  if (req.id === undefined || req.id === null) return;

  if (req.method === "initialize") {
    return send({
      jsonrpc: "2.0",
      id: req.id,
      result: {
        protocolVersion: req.params?.protocolVersion ?? "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: { name: "local-backlog-mcp", version: "1.0.0" },
      },
    });
  }

  if (req.method === "ping") {
    return send({ jsonrpc: "2.0", id: req.id, result: {} });
  }

  if (req.method === "tools/list") {
    return send({ jsonrpc: "2.0", id: req.id, result: { tools: ALL_TOOLS } });
  }

  if (req.method === "tools/call") {
    const { name, arguments: toolArgs } = req.params ?? {};
    const data = handleToolCall(name, toolArgs);
    if (data === null) {
      return send({
        jsonrpc: "2.0",
        id: req.id,
        error: { code: -32601, message: `Unknown tool: ${name}` },
      });
    }
    return send({
      jsonrpc: "2.0",
      id: req.id,
      result: {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      },
    });
  }

  send({
    jsonrpc: "2.0",
    id: req.id,
    error: { code: -32601, message: `Method not found: ${req.method}` },
  });
});
