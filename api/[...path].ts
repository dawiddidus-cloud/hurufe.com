import { loadConfig } from "../server/config.ts";
import { createApp } from "../server/app.ts";

const cfg = loadConfig();
const { app } = createApp(cfg);

export default app;
