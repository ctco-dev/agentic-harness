import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import type { TaskStore } from "./store.ts";

function send(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(body));
}

async function readJson(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return undefined;
  }
}

export function createApp(store: TaskStore): Server {
  return createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    const method = req.method ?? "GET";

    if (method === "GET" && url.pathname === "/health") {
      return send(res, 200, { status: "ok" });
    }

    if (method === "GET" && url.pathname === "/tasks") {
      return send(res, 200, store.list());
    }

    if (method === "POST" && url.pathname === "/tasks") {
      const body = (await readJson(req)) as { title?: unknown } | undefined;
      const title = typeof body?.title === "string" ? body.title.trim() : "";
      if (!title) return send(res, 400, { error: "title is required" });
      return send(res, 201, store.add(title));
    }

    const match = /^\/tasks\/([^/]+)$/.exec(url.pathname);
    if (method === "PATCH" && match) {
      const body = (await readJson(req)) as { done?: unknown } | undefined;
      if (typeof body?.done !== "boolean") {
        return send(res, 400, { error: "done must be a boolean" });
      }
      const task = store.setDone(match[1], body.done);
      return task ? send(res, 200, task) : send(res, 404, { error: "task not found" });
    }

    send(res, 404, { error: "not found" });
  });
}
