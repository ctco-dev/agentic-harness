import { loadConfig } from "./config.ts";
import { createApp } from "./server.ts";
import { TaskStore } from "./store.ts";

const config = loadConfig();
const server = createApp(new TaskStore(config.dataFile));

server.listen(config.port, () => {
  console.log(`taskboard listening on http://localhost:${config.port}`);
});
