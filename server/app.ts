import express from "express";
import compression from "compression";
import path from "node:path";
import fs from "node:fs";
import type { AppConfig } from "./config.js";
import { StoreDatabase } from "./db.js";
import {
  createOriginGuard,
  createPermissionsPolicy,
  createRateLimiters,
  createSecurityHeaders,
} from "./security.js";
import { createStripeWebhookHandler } from "./routes/webhooks.js";
import { createApiRouter } from "./routes/api.js";

export function createApp(cfg: AppConfig, dbInstance?: StoreDatabase) {
  const app = express();
  const db = dbInstance ?? new StoreDatabase(cfg.DB_PATH, cfg.IP_HASH_SALT);
  const { generalApiLimiter, strictMutationLimiter } = createRateLimiters(
    cfg.NODE_ENV === "test"
  );

  app.disable("x-powered-by");
  app.set("trust proxy", 1);

  app.use(createSecurityHeaders(cfg));
  app.use(createPermissionsPolicy());
  app.use(compression());

  // Stripe webhook MUST receive raw Buffer body before express.json()
  app.post(
    "/api/webhooks/stripe",
    express.raw({ type: "application/json", limit: "256kb" }),
    createStripeWebhookHandler(cfg, db)
  );

  app.use(express.json({ limit: "64kb" }));

  // API security & routes
  app.use("/api", generalApiLimiter);
  app.use("/api", createOriginGuard(cfg));
  app.use("/api", createApiRouter(cfg, db, strictMutationLimiter));

  // Unknown API endpoints return structured 404 JSON rather than SPA HTML
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "API endpoint not found." });
  });

  // Static frontend assets in production or when built
  const clientDist = path.resolve(process.cwd(), "dist", "client");
  const indexHtmlPath = path.join(clientDist, "index.html");

  if (fs.existsSync(clientDist)) {
    app.use(
      "/assets",
      express.static(path.join(clientDist, "assets"), {
        maxAge: "1y",
        immutable: true,
      })
    );

    app.use(
      express.static(clientDist, {
        index: false,
        maxAge: "1d",
      })
    );

    // Express 4 safe SPA fallback via middleware
    app.use((req, res, next) => {
      if (req.method !== "GET" && req.method !== "HEAD") {
        next();
        return;
      }
      if (req.path.startsWith("/api/")) {
        next();
        return;
      }
      if (fs.existsSync(indexHtmlPath)) {
        res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
        res.sendFile(indexHtmlPath);
        return;
      }
      next();
    });
  }

  // Centralized error handler (never leak stack traces in production)
  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      const isSyntaxErr =
        err instanceof SyntaxError && "status" in err && (err as { status?: number }).status === 400;
      if (isSyntaxErr) {
        res.status(400).json({ error: "Malformed JSON request body." });
        return;
      }
      if (cfg.NODE_ENV !== "production") {
        console.error("Unhandled server error:", err);
      }
      res.status(500).json({ error: "An unexpected internal error occurred." });
    }
  );

  return { app, db };
}
