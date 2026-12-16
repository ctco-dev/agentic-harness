import { existsSync, readFileSync } from "node:fs";

export interface Config {
  port: number;
  dataFile: string;
}

// Loads KEY=VALUE pairs from ./.env without overriding variables that are already set.
function loadDotEnv(path = ".env"): void {
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const match = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
    if (match && process.env[match[1]] === undefined) {
      process.env[match[1]] = match[2];
    }
  }
}

export function loadConfig(): Config {
  loadDotEnv();
  return {
    port: Number(process.env.PORT ?? 3000),
    dataFile: process.env.DATA_FILE ?? "data/tasks.json",
  };
}
