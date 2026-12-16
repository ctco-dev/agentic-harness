import { randomUUID } from "node:crypto";
import {
  closeSync,
  existsSync,
  fsyncSync,
  mkdirSync,
  openSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname } from "node:path";
import type { Task } from "./types.ts";

export class TaskStore {
  private tasks: Task[] = [];

  constructor(private readonly filePath: string) {
    if (existsSync(filePath)) {
      this.tasks = JSON.parse(readFileSync(filePath, "utf8")) as Task[];
    }
  }

  list(): Task[] {
    return [...this.tasks];
  }

  add(title: string): Task {
    const task: Task = { id: randomUUID(), title, done: false };
    this.tasks.push(task);
    this.save();
    return task;
  }

  setDone(id: string, done: boolean): Task | undefined {
    const task = this.tasks.find((t) => t.id === id);
    if (!task) return undefined;
    task.done = done;
    this.save();
    return task;
  }

  private save(): void {
    mkdirSync(dirname(this.filePath), { recursive: true });
    const tempPath = `${this.filePath}.${randomUUID()}.tmp`;
    try {
      const descriptor = openSync(tempPath, "wx");
      try {
        writeFileSync(descriptor, JSON.stringify(this.tasks, null, 2));
        fsyncSync(descriptor);
      } finally {
        closeSync(descriptor);
      }
      renameSync(tempPath, this.filePath);
    } finally {
      if (existsSync(tempPath)) rmSync(tempPath, { force: true });
    }
  }
}
