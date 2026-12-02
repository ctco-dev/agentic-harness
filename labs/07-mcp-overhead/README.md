# 07. MCP overhead (optional)

> Connect one read-only MCP server, measure what its tool definitions cost in context, and compare it with doing the same job through a command-line tool.

| | |
|---|---|
| **Failure modes** | lost context, untrusted input |
| **Time** | ~30 min · **optional**: skip if you are short on time |
| **Related theory** | Introduction to MCP (Claude Academy). Treat MCP as one mechanism inside a harness, not as harness engineering itself. |
| **Tested with** | _Not yet validated. Fill in after the first dry run._ Commands for adding MCP servers change between versions: check the [MCP docs](https://code.claude.com/docs/en/overview). |

## Rules for this lab

- Use **only an MCP server your organisation has approved**, and only a **read-only** one. Ask the facilitator which one to use.
- **No production credentials.** Use a token with the least access possible, or a public/read-only data source.
- Treat everything an MCP server returns as untrusted data (it can contain instructions aimed at the agent).

## 1. Setup

```bash
node labs/_shared/scripts/start-lab.mjs 07
```

You get the `taskboard` project. The facilitator tells you which MCP server to connect and how; the lab is deliberately independent of any particular server.
Connect it **for this project only** (so it doesn't leak into your other work).

## 2. Steps

### Step 1: Baseline context

- **Do:** start `claude` **before** connecting the server and run `/context`.
- **Record:** the total used.

### Step 2: Connect the server and measure

- **Do:** connect the approved read-only server, restart `claude`, run `/mcp` to confirm it is connected, then `/context`.
- **Record:** how much context the server's tool definitions use before you ask for anything. Number of tools it exposes.
- **Expect:** a measurable increase from tool definitions alone, bigger for servers with many tools.

### Step 3: Same small task, two ways

- **Do:** pick one small read-only question the server can answer (the facilitator suggests one). Ask it twice in fresh sessions:
  1. using the MCP server ("Use the <server> tools to ...").
  2. using an existing command-line tool or file ("Answer this without MCP, using the shell: ...").
- **Record:** context used, result quality, number of tool calls, and what you had to trust (a server process, a token, returned text).
- **Expect:** either route can win. The point is to weigh capability against context cost and added trust.

## 3. Check yourself

- Can you state the cost of having this server connected even when you don't use it?
- What would you have to review before allowing this server for the whole team? (Think supply chain, credentials and returned content.)

## 4. Debrief

- How much context did the tool definitions take? Was it worth it?
- Which route gave the better answer, and which carried more risk?
- Who in your organisation should approve MCP servers, and how?
