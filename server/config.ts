import "dotenv/config";
import { z } from "zod";
import path from "node:path";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  APP_ORIGIN: z.string().url().optional(),
  DB_PATH: z.string().optional(),
  IP_HASH_SALT: z.string().min(8).default("hurufe-dev-ephemeral-salt-change-in-production"),
  STRIPE_SECRET_KEY: z.string().optional().default(""),
  STRIPE_WEBHOOK_SECRET: z.string().optional().default(""),
  STRIPE_PAYMENT_LINK_URL: z.string().optional().default(""),
  LEGAL_ENTITY_NAME: z.string().default("HURUFÉ Fine Jewelry Atelier"),
  LEGAL_CR_NUMBER: z.string().default("Commercial Registration Pending Issuance"),
  LEGAL_VAT_NUMBER: z.string().default("VAT Registration Pending Issuance"),
  LEGAL_ADDRESS: z.string().default("Olaya District, Riyadh, Kingdom of Saudi Arabia"),
  SUPPORT_EMAIL: z.string().email().default("dawiddidus@gmail.com"),
  INSTAGRAM_URL: z.string().default("https://instagram.com/hurufe.jewellery"),
});

export interface AppConfig {
  NODE_ENV: "development" | "production" | "test";
  PORT: number;
  APP_ORIGIN: string;
  DB_PATH: string;
  IP_HASH_SALT: string;
  STRIPE_SECRET_KEY: string;
  STRIPE_WEBHOOK_SECRET: string;
  STRIPE_PAYMENT_LINK_URL: string;
  LEGAL_ENTITY_NAME: string;
  LEGAL_CR_NUMBER: string;
  LEGAL_VAT_NUMBER: string;
  LEGAL_ADDRESS: string;
  SUPPORT_EMAIL: string;
  INSTAGRAM_URL: string;
}

export function loadConfig(overrides: Partial<Record<string, string>> = {}): AppConfig {
  const merged = { ...process.env, ...overrides };
  const parsed = envSchema.safeParse(merged);
  if (!parsed.success) {
    console.error("Invalid environment configuration:", parsed.error.flatten().fieldErrors);
    throw new Error("Invalid server environment configuration");
  }

  const isVercel = merged.VERCEL === "1";
  const vercelHost = merged.VERCEL_PROJECT_PRODUCTION_URL || merged.VERCEL_URL;
  const fallbackOrigin = vercelHost ? `https://${vercelHost}` : "http://localhost:3000";
  // On Vercel the filesystem is read-only except /tmp, so always ignore any DB_PATH copied from a local .env
  const rawDbPath = isVercel
    ? "/tmp/hurufe.sqlite"
    : parsed.data.DB_PATH || "./data/hurufe.sqlite";
  // Never let a localhost APP_ORIGIN copied from a local .env break Stripe return URLs in production
  const envOrigin = parsed.data.APP_ORIGIN;
  const originIsLocal = !!envOrigin && /localhost|127\.0\.0\.1/.test(envOrigin);
  const resolvedOrigin = envOrigin && !(isVercel && originIsLocal) ? envOrigin : fallbackOrigin;

  const resolvedDbPath =
    rawDbPath === ":memory:" || path.isAbsolute(rawDbPath)
      ? rawDbPath
      : path.resolve(process.cwd(), rawDbPath);

  return {
    ...parsed.data,
    APP_ORIGIN: resolvedOrigin,
    DB_PATH: resolvedDbPath,
  };
}
