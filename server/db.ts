import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";

export type OrderStatus = "pending_payment" | "reserved" | "paid" | "cancelled" | "failed";

export interface StoredOrder {
  id: number;
  order_ref: string;
  lookup_token_hash: string;
  status: OrderStatus;
  payment_provider: "stripe_checkout" | "stripe_link" | "atelier_reservation";
  stripe_session_id: string | null;
  currency: string;
  subtotal_halalas: number;
  shipping_halalas: number;
  total_halalas: number;
  customer_email: string;
  customer_name: string;
  customer_phone: string;
  shipping_address_json: string;
  items_json: string;
  consent_terms_at: string;
  consent_bespoke_at: string;
  locale: string;
  created_at: string;
  updated_at: string;
}

interface SqliteLike {
  exec(sql: string): void;
  prepare(sql: string): {
    run(...params: unknown[]): { changes?: number | bigint };
    get(...params: unknown[]): unknown;
  };
  close(): void;
}

export class StoreDatabase {
  public readonly db: SqliteLike | null = null;
  private readonly ipSalt: string;

  // Serverless-safe in-memory fallback (used automatically on Vercel or if node:sqlite is unavailable)
  private nextOrderId = 1;
  private readonly memOrders = new Map<string, StoredOrder>();
  private readonly memStripeIndex = new Map<string, string>();
  private readonly memContacts: unknown[] = [];
  private readonly memNewsletter = new Map<
    string,
    { email: string; locale: string; subscribed: number; unsubscribe_token: string; consent_at: string; updated_at: string }
  >();
  private readonly memConsents: unknown[] = [];

  constructor(dbPath: string, ipSalt: string) {
    this.ipSalt = ipSalt;

    // On Vercel serverless, use pure-JS memory store so there is zero risk of missing node:sqlite or read-only FS crashes
    if (process.env.VERCEL !== "1") {
      try {
        const req = createRequire(import.meta.url);
        const sqliteMod = req("node:sqlite") as { DatabaseSync: new (p: string) => SqliteLike };
        let resolved = dbPath;
        if (resolved !== ":memory:") {
          try {
            fs.mkdirSync(path.dirname(resolved), { recursive: true });
          } catch {
            resolved = path.join(os.tmpdir(), "hurufe.sqlite");
          }
        }
        this.db = new sqliteMod.DatabaseSync(resolved);
        this.db.exec("PRAGMA journal_mode = WAL;");
        this.db.exec("PRAGMA foreign_keys = ON;");
        this.migrate();
      } catch {
        this.db = null;
      }
    }
  }

  private migrate(): void {
    if (!this.db) return;
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_ref TEXT NOT NULL UNIQUE,
        lookup_token_hash TEXT NOT NULL,
        status TEXT NOT NULL,
        payment_provider TEXT NOT NULL,
        stripe_session_id TEXT UNIQUE,
        currency TEXT NOT NULL,
        subtotal_halalas INTEGER NOT NULL,
        shipping_halalas INTEGER NOT NULL,
        total_halalas INTEGER NOT NULL,
        customer_email TEXT NOT NULL,
        customer_name TEXT NOT NULL,
        customer_phone TEXT NOT NULL,
        shipping_address_json TEXT NOT NULL,
        items_json TEXT NOT NULL,
        consent_terms_at TEXT NOT NULL,
        consent_bespoke_at TEXT NOT NULL,
        locale TEXT NOT NULL DEFAULT 'en',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_orders_ref ON orders(order_ref);
      CREATE INDEX IF NOT EXISTS idx_orders_stripe ON orders(stripe_session_id);

      CREATE TABLE IF NOT EXISTS contact_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        reference_code TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        inquiry_type TEXT NOT NULL,
        order_ref TEXT,
        message TEXT NOT NULL,
        ip_hash TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS newsletter_subscribers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL UNIQUE,
        locale TEXT NOT NULL DEFAULT 'en',
        subscribed INTEGER NOT NULL DEFAULT 1,
        unsubscribe_token TEXT NOT NULL,
        consent_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS consent_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        consent_id TEXT NOT NULL,
        necessary INTEGER NOT NULL DEFAULT 1,
        analytics INTEGER NOT NULL DEFAULT 0,
        marketing INTEGER NOT NULL DEFAULT 0,
        policy_version TEXT NOT NULL,
        ip_hash TEXT NOT NULL,
        user_agent TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
    `);
  }

  public hashValue(value: string): string {
    return crypto.createHmac("sha256", this.ipSalt).update(value).digest("hex");
  }

  public hashIp(ip: string): string {
    return this.hashValue(ip || "unknown");
  }

  public createOrder(input: {
    orderRef: string;
    lookupToken: string;
    status: OrderStatus;
    paymentProvider: StoredOrder["payment_provider"];
    stripeSessionId?: string | null;
    currency: string;
    subtotalHalalas: number;
    shippingHalalas: number;
    totalHalalas: number;
    customerEmail: string;
    customerName: string;
    customerPhone: string;
    shippingAddress: Record<string, string>;
    items: unknown[];
    consentTermsAt: string;
    consentBespokeAt: string;
    locale: string;
  }): void {
    const now = new Date().toISOString();
    const tokenHash = this.hashValue(input.lookupToken);

    if (!this.db) {
      const record: StoredOrder = {
        id: this.nextOrderId++,
        order_ref: input.orderRef,
        lookup_token_hash: tokenHash,
        status: input.status,
        payment_provider: input.paymentProvider,
        stripe_session_id: input.stripeSessionId ?? null,
        currency: input.currency,
        subtotal_halalas: input.subtotalHalalas,
        shipping_halalas: input.shippingHalalas,
        total_halalas: input.totalHalalas,
        customer_email: input.customerEmail,
        customer_name: input.customerName,
        customer_phone: input.customerPhone,
        shipping_address_json: JSON.stringify(input.shippingAddress),
        items_json: JSON.stringify(input.items),
        consent_terms_at: input.consentTermsAt,
        consent_bespoke_at: input.consentBespokeAt,
        locale: input.locale,
        created_at: now,
        updated_at: now,
      };
      this.memOrders.set(input.orderRef, record);
      if (record.stripe_session_id) {
        this.memStripeIndex.set(record.stripe_session_id, input.orderRef);
      }
      return;
    }

    const stmt = this.db.prepare(`
      INSERT INTO orders (
        order_ref, lookup_token_hash, status, payment_provider, stripe_session_id,
        currency, subtotal_halalas, shipping_halalas, total_halalas,
        customer_email, customer_name, customer_phone,
        shipping_address_json, items_json, consent_terms_at, consent_bespoke_at,
        locale, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(
      input.orderRef,
      tokenHash,
      input.status,
      input.paymentProvider,
      input.stripeSessionId ?? null,
      input.currency,
      input.subtotalHalalas,
      input.shippingHalalas,
      input.totalHalalas,
      input.customerEmail,
      input.customerName,
      input.customerPhone,
      JSON.stringify(input.shippingAddress),
      JSON.stringify(input.items),
      input.consentTermsAt,
      input.consentBespokeAt,
      input.locale,
      now,
      now
    );
  }

  public attachStripeSession(orderRef: string, stripeSessionId: string): void {
    if (!this.db) {
      const row = this.memOrders.get(orderRef);
      if (row) {
        row.stripe_session_id = stripeSessionId;
        row.updated_at = new Date().toISOString();
        this.memStripeIndex.set(stripeSessionId, orderRef);
      }
      return;
    }
    const stmt = this.db.prepare(
      `UPDATE orders SET stripe_session_id = ?, updated_at = ? WHERE order_ref = ?`
    );
    stmt.run(stripeSessionId, new Date().toISOString(), orderRef);
  }

  public updateOrderStatusByStripeSession(stripeSessionId: string, status: OrderStatus): boolean {
    if (!this.db) {
      const ref = this.memStripeIndex.get(stripeSessionId);
      if (!ref) return false;
      return this.updateOrderStatusByRef(ref, status);
    }
    const stmt = this.db.prepare(
      `UPDATE orders SET status = ?, updated_at = ? WHERE stripe_session_id = ?`
    );
    const res = stmt.run(status, new Date().toISOString(), stripeSessionId);
    return Number(res.changes) > 0;
  }

  public updateOrderStatusByRef(orderRef: string, status: OrderStatus): boolean {
    if (!this.db) {
      const row = this.memOrders.get(orderRef);
      if (!row) return false;
      row.status = status;
      row.updated_at = new Date().toISOString();
      return true;
    }
    const stmt = this.db.prepare(
      `UPDATE orders SET status = ?, updated_at = ? WHERE order_ref = ?`
    );
    const res = stmt.run(status, new Date().toISOString(), orderRef);
    return Number(res.changes) > 0;
  }

  public getOrderAuthorized(orderRef: string, lookupToken: string): StoredOrder | null {
    const row = this.db
      ? (this.db.prepare(`SELECT * FROM orders WHERE order_ref = ? LIMIT 1`).get(orderRef) as
          | StoredOrder
          | undefined)
      : this.memOrders.get(orderRef);
    if (!row) return null;
    const incomingHash = this.hashValue(lookupToken);
    const a = Buffer.from(row.lookup_token_hash, "hex");
    const b = Buffer.from(incomingHash, "hex");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }
    return row;
  }

  public saveContactMessage(input: {
    referenceCode: string;
    name: string;
    email: string;
    inquiryType: string;
    orderRef?: string;
    message: string;
    ip: string;
  }): void {
    if (!this.db) {
      this.memContacts.push({ ...input, ipHash: this.hashIp(input.ip), createdAt: new Date().toISOString() });
      return;
    }
    const stmt = this.db.prepare(`
      INSERT INTO contact_messages (
        reference_code, name, email, inquiry_type, order_ref, message, ip_hash, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(
      input.referenceCode,
      input.name,
      input.email,
      input.inquiryType,
      input.orderRef ?? null,
      input.message,
      this.hashIp(input.ip),
      new Date().toISOString()
    );
  }

  public upsertNewsletter(email: string, locale: string): {
    alreadySubscribed: boolean;
    unsubscribeToken: string;
  } {
    const normalized = email.trim().toLowerCase();
    const now = new Date().toISOString();

    if (!this.db) {
      const existing = this.memNewsletter.get(normalized);
      if (existing) {
        if (existing.subscribed === 1) {
          return { alreadySubscribed: true, unsubscribeToken: existing.unsubscribe_token };
        }
        existing.subscribed = 1;
        existing.locale = locale;
        existing.consent_at = now;
        existing.updated_at = now;
        return { alreadySubscribed: false, unsubscribeToken: existing.unsubscribe_token };
      }
      const token = crypto.randomBytes(24).toString("hex");
      this.memNewsletter.set(normalized, {
        email: normalized,
        locale,
        subscribed: 1,
        unsubscribe_token: token,
        consent_at: now,
        updated_at: now,
      });
      return { alreadySubscribed: false, unsubscribeToken: token };
    }

    const existing = this.db
      .prepare(`SELECT subscribed, unsubscribe_token FROM newsletter_subscribers WHERE email = ?`)
      .get(normalized) as { subscribed: number; unsubscribe_token: string } | undefined;

    if (existing) {
      if (existing.subscribed === 1) {
        return { alreadySubscribed: true, unsubscribeToken: existing.unsubscribe_token };
      }
      this.db
        .prepare(
          `UPDATE newsletter_subscribers SET subscribed = 1, locale = ?, consent_at = ?, updated_at = ? WHERE email = ?`
        )
        .run(locale, now, now, normalized);
      return { alreadySubscribed: false, unsubscribeToken: existing.unsubscribe_token };
    }

    const token = crypto.randomBytes(24).toString("hex");
    this.db
      .prepare(
        `INSERT INTO newsletter_subscribers (email, locale, subscribed, unsubscribe_token, consent_at, updated_at)
         VALUES (?, ?, 1, ?, ?, ?)`
      )
      .run(normalized, locale, token, now, now);
    return { alreadySubscribed: false, unsubscribeToken: token };
  }

  public unsubscribeNewsletter(token: string): boolean {
    if (!this.db) {
      for (const rec of this.memNewsletter.values()) {
        if (rec.unsubscribe_token === token) {
          rec.subscribed = 0;
          rec.updated_at = new Date().toISOString();
          return true;
        }
      }
      return false;
    }
    const res = this.db
      .prepare(`UPDATE newsletter_subscribers SET subscribed = 0, updated_at = ? WHERE unsubscribe_token = ?`)
      .run(new Date().toISOString(), token);
    return Number(res.changes) > 0;
  }

  public logConsent(input: {
    consentId: string;
    necessary: boolean;
    analytics: boolean;
    marketing: boolean;
    policyVersion: string;
    ip: string;
    userAgent: string;
  }): void {
    if (!this.db) {
      this.memConsents.push({ ...input, ipHash: this.hashIp(input.ip), createdAt: new Date().toISOString() });
      return;
    }
    this.db
      .prepare(
        `INSERT INTO consent_logs (consent_id, necessary, analytics, marketing, policy_version, ip_hash, user_agent, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        input.consentId,
        input.necessary ? 1 : 0,
        input.analytics ? 1 : 0,
        input.marketing ? 1 : 0,
        input.policyVersion,
        this.hashIp(input.ip),
        input.userAgent.slice(0, 240),
        new Date().toISOString()
      );
  }

  public close(): void {
    if (this.db) {
      this.db.close();
    }
  }
}
