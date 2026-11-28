import { loadConfig } from "./config";
import { createApp } from "./app";

const cfg = loadConfig();
const { app, db } = createApp(cfg);

const server = app.listen(cfg.PORT, () => {
  console.log(`HURUFÉ server listening on http://localhost:${cfg.PORT} [${cfg.NODE_ENV}]`);
});

function shutdown(signal: string) {
  console.log(`Received ${signal}, closing HURUFÉ server gracefully...`);
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
