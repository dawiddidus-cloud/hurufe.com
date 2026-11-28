import type { IncomingMessage, ServerResponse } from "node:http";
import { loadConfig } from "../server/config.js";
import { createApp } from "../server/app.js";

type NodeHandler = (req: IncomingMessage, res: ServerResponse) => void;

let cachedApp: NodeHandler | null = null;

function getApp(): NodeHandler {
  if (!cachedApp) {
    cachedApp = createApp(loadConfig()).app as unknown as NodeHandler;
  }
  return cachedApp;
}

export default function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    return getApp()(req, res);
  } catch (err) {
    console.error("HURUFE_BOOT_ERROR", err);
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json");
    res.end(
      JSON.stringify({
        error: "Server initialisation failed.",
      })
    );
  }
}
