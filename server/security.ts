import type { Request, Response, NextFunction, RequestHandler } from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import type { AppConfig } from "./config.js";

export function createSecurityHeaders(cfg: AppConfig): RequestHandler {
  const isProd = cfg.NODE_ENV === "production";
  return helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
        imgSrc: ["'self'", "data:", "blob:"],
        connectSrc: ["'self'", "https://api.stripe.com"],
        formAction: ["'self'", "https://checkout.stripe.com", "https://buy.stripe.com"],
        frameAncestors: ["'none'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        upgradeInsecureRequests: isProd ? [] : null,
      },
    },
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: "same-origin" },
    referrerPolicy: { policy: "strict-origin-when-cross-origin" },
    frameguard: { action: "deny" },
    hsts: isProd ? { maxAge: 31536000, includeSubDomains: true, preload: true } : false,
  });
}

export function createPermissionsPolicy(): RequestHandler {
  return (_req: Request, res: Response, next: NextFunction) => {
    res.setHeader(
      "Permissions-Policy",
      "camera=(), microphone=(), geolocation=(), payment=(self \"https://checkout.stripe.com\" \"https://buy.stripe.com\"), usb=()"
    );
    next();
  };
}

export function createOriginGuard(cfg: AppConfig): RequestHandler {
  const allowedOrigin = new URL(cfg.APP_ORIGIN).origin;
  const devOrigins = new Set([
    allowedOrigin,
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    `http://localhost:${cfg.PORT}`,
    `http://127.0.0.1:${cfg.PORT}`,
  ]);

  return (req: Request, res: Response, next: NextFunction) => {
    if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") {
      next();
      return;
    }

    const customHeader = req.get("X-Requested-With");
    if (customHeader !== "HURUFE-Storefront") {
      res.status(403).json({
        error: "Forbidden: missing security header.",
        code: "MISSING_CSRF_HEADER",
      });
      return;
    }

    const origin = req.get("Origin");
    const host = req.get("Host");
    const isVercel = process.env.VERCEL === "1";
    if (origin) {
      let originValid = false;
      try {
        const parsed = new URL(origin);
        const parsedOrigin = parsed.origin;
        if (devOrigins.has(parsedOrigin)) {
          originValid = true;
        } else if (host && (parsedOrigin === `http://${host}` || parsedOrigin === `https://${host}`)) {
          originValid = true;
        } else if (isVercel && parsed.protocol === "https:" && parsed.hostname.endsWith(".vercel.app")) {
          originValid = true;
        }
      } catch {
        originValid = false;
      }

      if (!originValid) {
        res.status(403).json({
          error: "Forbidden: untrusted request origin.",
          code: "INVALID_ORIGIN",
        });
        return;
      }
    }

    next();
  };
}

export function createRateLimiters(isTest: boolean) {
  const noop: RequestHandler = (_req, _res, next) => next();
  if (isTest) {
    return {
      generalApiLimiter: noop,
      strictMutationLimiter: noop,
    };
  }

  const generalApiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 180,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many requests. Please pause briefly and try again." },
  });

  const strictMutationLimiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Rate limit exceeded for submissions. Please wait a few minutes." },
  });

  return { generalApiLimiter, strictMutationLimiter };
}
