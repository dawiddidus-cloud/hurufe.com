import type { IncomingMessage, ServerResponse } from "node:http";

type NodeHandler = (req: IncomingMessage, res: ServerResponse) => void;

let cachedApp: NodeHandler | null = null;

async function getApp(): Promise<NodeHandler> {
  if (!cachedApp) {
    const { loadConfig } = await import("../server/config.ts");
    const { createApp } = await import("../server/app.ts");
    cachedApp = createApp(loadConfig()).app as unknown as NodeHandler;
  }
  return cachedApp;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    const app = await getApp();
    return app(req, res);
  } catch (err) {
    // Visible in Vercel -> Deployments -> Functions logs
    console.error("HURUFE_BOOT_ERROR", err);
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ error: "Server initialisation failed." }));
  }
}
