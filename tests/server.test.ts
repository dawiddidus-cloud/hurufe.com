import { describe, it, expect, beforeEach, afterEach } from "vitest";
import Stripe from "stripe";
import request from "supertest";
import { loadConfig } from "../server/config.ts";
import { resolveIsoCountryCode } from "../server/routes/api.ts";
import { createApp } from "../server/app.ts";
import { StoreDatabase } from "../server/db.ts";

describe("HURUFÉ Storefront Security & API Suite", () => {
  let db: StoreDatabase;
  let app: ReturnType<typeof createApp>["app"];

  beforeEach(() => {
    const cfg = loadConfig({
      NODE_ENV: "test",
      PORT: "3456",
      APP_ORIGIN: "https://hurufe.com",
      DB_PATH: ":memory:",
      IP_HASH_SALT: "test-salt-1234567890",
      STRIPE_SECRET_KEY: "",
      STRIPE_PAYMENT_LINK_URL: "",
    });
    const built = createApp(cfg);
    app = built.app;
    db = built.db;
  });

  afterEach(() => {
    db.close();
  });

  it("returns health check and hardened security headers (CSP, XFO, XCTO)", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.headers["content-security-policy"]).toContain("script-src 'self'");
    expect(res.headers["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["x-frame-options"]).toBe("DENY");
    expect(res.headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(res.headers["permissions-policy"]).toContain("camera=()");
    expect(res.headers["x-powered-by"]).toBeUndefined();
  });

  it("does not leak secret keys in /api/config", async () => {
    const res = await request(app).get("/api/config");
    expect(res.status).toBe(200);
    expect(res.body.brand).toBe("HURUFÉ");
    expect(JSON.stringify(res.body)).not.toContain("STRIPE_SECRET_KEY");
    expect(JSON.stringify(res.body)).not.toContain("IP_HASH_SALT");
  });

  it("blocks state-changing POST requests missing X-Requested-With or from untrusted origin", async () => {
    const missingHeader = await request(app).post("/api/newsletter").send({
      email: "client@example.com",
      locale: "en",
      consent: true,
    });
    expect(missingHeader.status).toBe(403);
    expect(missingHeader.body.code).toBe("MISSING_CSRF_HEADER");

    const badOrigin = await request(app)
      .post("/api/newsletter")
      .set("X-Requested-With", "HURUFE-Storefront")
      .set("Origin", "https://evil-attacker.example")
      .send({
        email: "client@example.com",
        locale: "en",
        consent: true,
      });
    expect(badOrigin.status).toBe(403);
    expect(badOrigin.body.code).toBe("INVALID_ORIGIN");
  });

  it("rejects non-Arabic names and computes authoritative server-side pricing", async () => {
    const invalidName = await request(app)
      .post("/api/checkout/session")
      .set("X-Requested-With", "HURUFE-Storefront")
      .set("Origin", "https://hurufe.com")
      .send({
        locale: "en",
        customer: {
          email: "nora@example.com",
          firstName: "Nora",
          lastName: "Al Saud",
          addressLine1: "King Fahd Rd 12",
          city: "Riyadh",
          postalCode: "11564",
          country: "Saudi Arabia",
          phone: "+966500000001",
        },
        consents: {
          termsAccepted: true,
          bespokePolicyAccepted: true,
        },
        items: [
          {
            productId: "signature-arabic-name-necklace",
            arabicName: "Nora",
            script: "naskh",
            finish: "gold_18k_vermeil",
            chain: "45cm",
            quantity: 1,
            spellingConfirmed: true,
          },
        ],
      });
    expect(invalidName.status).toBe(400);

    const validOrder = await request(app)
      .post("/api/checkout/session")
      .set("X-Requested-With", "HURUFE-Storefront")
      .set("Origin", "https://hurufe.com")
      .send({
        locale: "en",
        customer: {
          email: "nora@example.com",
          firstName: "Nora",
          lastName: "Al Saud",
          addressLine1: "King Fahd Rd 12",
          city: "Riyadh",
          postalCode: "11564",
          country: "Saudi Arabia",
          phone: "+966500000001",
        },
        consents: {
          termsAccepted: true,
          bespokePolicyAccepted: true,
        },
        items: [
          {
            productId: "signature-arabic-name-necklace",
            arabicName: "نور",
            script: "naskh",
            finish: "gold_18k_vermeil",
            chain: "50cm",
            quantity: 1,
            spellingConfirmed: true,
            // Attempted client tampering ignored/rejected by server pricing
            unitPriceHalalas: 100,
          },
        ],
      });

    expect(validOrder.status).toBe(201);
    expect(validOrder.body.orderRef).toMatch(/^HRF-[A-F0-9]{8}$/);
    expect(validOrder.body.lookupToken).toBeTruthy();
    // 39.99 SAR + 29.00 SAR shipping = 68.99 SAR (6899 halalas)
    expect(validOrder.body.totals.subtotalHalalas).toBe(3999);
    expect(validOrder.body.totals.shippingHalalas).toBe(2900);
    expect(validOrder.body.totals.totalHalalas).toBe(6899);

    // IDOR protection on GET /api/orders/:orderRef
    const unauth = await request(app).get(`/api/orders/${validOrder.body.orderRef}`);
    expect(unauth.status).toBe(401);

    const wrongToken = await request(app).get(
      `/api/orders/${validOrder.body.orderRef}?token=wrong-token-123`
    );
    expect(wrongToken.status).toBe(404);

    const auth = await request(app).get(
      `/api/orders/${validOrder.body.orderRef}?token=${validOrder.body.lookupToken}`
    );
    expect(auth.status).toBe(200);
    expect(auth.body.orderRef).toBe(validOrder.body.orderRef);
    expect(auth.body.totalHalalas).toBe(6899);

    const removedFinish = await request(app)
      .post("/api/checkout/session")
      .set("X-Requested-With", "HURUFE-Storefront")
      .set("Origin", "https://hurufe.com")
      .send({
        locale: "en",
        customer: {
          email: "nora@example.com",
          firstName: "Nora",
          lastName: "Al Saud",
          addressLine1: "King Fahd Rd 12",
          city: "Riyadh",
          postalCode: "11564",
          country: "Saudi Arabia",
          phone: "+966500000001",
        },
        consents: {
          termsAccepted: true,
          bespokePolicyAccepted: true,
        },
        items: [
          {
            productId: "signature-arabic-name-necklace",
            arabicName: "نور",
            script: "ruqaa",
            finish: "rose_18k_vermeil",
            chain: "45cm",
            quantity: 1,
            spellingConfirmed: true,
          },
        ],
      });
    expect(removedFinish.status).toBe(400);
  });

  it("handles contact form validation, honeypot rejection, and persistence", async () => {
    const bot = await request(app)
      .post("/api/contact")
      .set("X-Requested-With", "HURUFE-Storefront")
      .set("Origin", "https://hurufe.com")
      .send({
        name: "Spam Bot",
        email: "bot@example.com",
        inquiryType: "press_general",
        message: "Buy cheap SEO services now please!",
        website: "https://spam.example",
      });
    expect(bot.status).toBe(400);

    const ok = await request(app)
      .post("/api/contact")
      .set("X-Requested-With", "HURUFE-Storefront")
      .set("Origin", "https://hurufe.com")
      .send({
        name: "Layla",
        email: "layla@example.com",
        inquiryType: "spelling_check",
        message: "Could you verify how Layla is best written in Classic Naskh script?",
        website: "",
      });
    expect(ok.status).toBe(201);
    expect(ok.body.referenceCode).toMatch(/^MSG-/);
  });

  it("supports newsletter opt-in, idempotent duplicate check, unsubscribe, and consent logging", async () => {
    const sub1 = await request(app)
      .post("/api/newsletter")
      .set("X-Requested-With", "HURUFE-Storefront")
      .set("Origin", "https://hurufe.com")
      .send({
        email: "VIP@Example.com",
        locale: "en",
        consent: true,
        website: "",
      });
    expect(sub1.status).toBe(201);
    expect(sub1.body.alreadySubscribed).toBe(false);
    const token = sub1.body.unsubscribeToken;

    const sub2 = await request(app)
      .post("/api/newsletter")
      .set("X-Requested-With", "HURUFE-Storefront")
      .set("Origin", "https://hurufe.com")
      .send({
        email: "vip@example.com",
        locale: "en",
        consent: true,
        website: "",
      });
    expect(sub2.status).toBe(200);
    expect(sub2.body.alreadySubscribed).toBe(true);

    const unsub = await request(app)
      .post("/api/newsletter/unsubscribe")
      .set("X-Requested-With", "HURUFE-Storefront")
      .set("Origin", "https://hurufe.com")
      .send({ token });
    expect(unsub.status).toBe(200);

    const consentRes = await request(app)
      .post("/api/consent")
      .set("X-Requested-With", "HURUFE-Storefront")
      .set("Origin", "https://hurufe.com")
      .send({
        consentId: "consent-uuid-12345",
        necessary: true,
        analytics: false,
        marketing: false,
        policyVersion: "2026-11-27",
      });
    expect(consentRes.status).toBe(201);
  });

  it("verifies Stripe webhook signatures and updates order status for completed and failed payments", async () => {
    const webhookSecret = "whsec_test_secret_for_vitest";
    const stripeCfg = loadConfig({
      NODE_ENV: "test",
      PORT: "3456",
      APP_ORIGIN: "https://www.hurufe.com",
      DB_PATH: ":memory:",
      IP_HASH_SALT: "test-salt-1234567890",
      STRIPE_SECRET_KEY: "sk_test_dummy_key_for_webhook_construct",
      STRIPE_WEBHOOK_SECRET: webhookSecret,
    });
    const built = createApp(stripeCfg);
    const stripeClient = new Stripe("sk_test_dummy_key_for_webhook_construct");

    try {
      built.db.createOrder({
        orderRef: "HRF-TESTPAID",
        lookupToken: "tok-paid-1234567890abcdef",
        status: "pending_payment",
        paymentProvider: "stripe_checkout",
        stripeSessionId: "cs_test_123",
        currency: "SAR",
        subtotalHalalas: 3999,
        shippingHalalas: 2900,
        totalHalalas: 6899,
        customerEmail: "buyer@example.com",
        customerName: "Nora Al Saud",
        customerPhone: "+966500000001",
        shippingAddress: {
          addressLine1: "King Fahd Rd 12",
          city: "Riyadh",
          postalCode: "11564",
          country: "Saudi Arabia",
        },
        items: [],
        consentTermsAt: new Date().toISOString(),
        consentBespokeAt: new Date().toISOString(),
        locale: "en",
      });

      const payload = JSON.stringify({
        id: "evt_test_completed",
        object: "event",
        type: "checkout.session.completed",
        data: {
          object: {
            id: "cs_test_123",
            metadata: { order_ref: "HRF-TESTPAID" },
          },
        },
      });
      const sig = stripeClient.webhooks.generateTestHeaderString({
        payload,
        secret: webhookSecret,
      });

      const res = await request(built.app)
        .post("/api/webhooks/stripe")
        .set("stripe-signature", sig)
        .set("Content-Type", "application/json")
        .send(payload);
      expect(res.status).toBe(200);
      expect(res.body.received).toBe(true);

      const orderRes = await request(built.app).get(
        "/api/orders/HRF-TESTPAID?token=tok-paid-1234567890abcdef"
      );
      expect(orderRes.status).toBe(200);
      expect(orderRes.body.status).toBe("paid");

      const failPayload = JSON.stringify({
        id: "evt_test_failed",
        object: "event",
        type: "payment_intent.payment_failed",
        data: {
          object: {
            id: "pi_test_123",
            metadata: { order_ref: "HRF-TESTPAID" },
          },
        },
      });
      const failSig = stripeClient.webhooks.generateTestHeaderString({
        payload: failPayload,
        secret: webhookSecret,
      });
      const failRes = await request(built.app)
        .post("/api/webhooks/stripe")
        .set("stripe-signature", failSig)
        .set("Content-Type", "application/json")
        .send(failPayload);
      expect(failRes.status).toBe(200);

      const failedOrderRes = await request(built.app).get(
        "/api/orders/HRF-TESTPAID?token=tok-paid-1234567890abcdef"
      );
      expect(failedOrderRes.status).toBe(200);
      expect(failedOrderRes.body.status).toBe("failed");
    } finally {
      built.db.close();
    }
  });

  it("resolves English, Arabic, Polish, and ISO country inputs for Stripe shipping", () => {
    expect(resolveIsoCountryCode("Saudi Arabia")).toBe("SA");
    expect(resolveIsoCountryCode("ksa")).toBe("SA");
    expect(resolveIsoCountryCode("المملكة العربية السعودية")).toBe("SA");
    expect(resolveIsoCountryCode("Poland")).toBe("PL");
    expect(resolveIsoCountryCode("Polska")).toBe("PL");
    expect(resolveIsoCountryCode("UAE")).toBe("AE");
    expect(resolveIsoCountryCode("GB")).toBe("GB");
    expect(resolveIsoCountryCode("Unknown Atlantis")).toBeNull();
  });
});
