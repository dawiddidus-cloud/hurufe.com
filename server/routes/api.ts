import { Router } from "express";
import crypto from "node:crypto";
import Stripe from "stripe";
import { z } from "zod";
import type { AppConfig } from "../config.js";
import type { StoreDatabase } from "../db.js";
import {
  CHAIN_OPTIONS,
  FINISH_OPTIONS,
  SCRIPT_OPTIONS,
  SIGNATURE_PRODUCT,
  priceOrderItems,
} from "../catalog.js";

const checkoutItemSchema = z.object({
  productId: z.string().min(1).max(64),
  arabicName: z.string().min(2).max(20),
  script: z.literal("naskh").default("naskh"),
  finish: z.enum(["gold_18k_vermeil", "sterling_925"]),
  chain: z.enum(["40cm", "45cm", "50cm"]),
  quantity: z.number().int().min(1).max(10),
  spellingConfirmed: z.literal(true),
});

const checkoutSchema = z.object({
  locale: z.enum(["en", "ar"]).default("en"),
  customer: z.object({
    email: z.string().trim().email().max(160),
    firstName: z.string().trim().min(1).max(80),
    lastName: z.string().trim().min(1).max(80),
    addressLine1: z.string().trim().min(3).max(200),
    city: z.string().trim().min(2).max(100),
    postalCode: z.string().trim().min(2).max(24),
    country: z.string().trim().min(2).max(80),
    phone: z.string().trim().min(6).max(32),
  }),
  consents: z.object({
    termsAccepted: z.literal(true),
    bespokePolicyAccepted: z.literal(true),
  }),
  items: z.array(checkoutItemSchema).min(1).max(10),
});

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(160),
  inquiryType: z
    .enum(["spelling_check", "order_support", "bespoke_request", "press_general"])
    .default("spelling_check"),
  orderRef: z.string().trim().max(40).optional().default(""),
  message: z.string().trim().min(10).max(2000),
  website: z.string().max(120).optional().default(""), // honeypot
});

const newsletterSchema = z.object({
  email: z.string().trim().email().max(160),
  locale: z.enum(["en", "ar"]).default("en"),
  consent: z.literal(true),
  website: z.string().max(120).optional().default(""), // honeypot
});

const consentSchema = z.object({
  consentId: z.string().min(8).max(80),
  necessary: z.literal(true),
  analytics: z.boolean(),
  marketing: z.boolean(),
  policyVersion: z.string().min(1).max(32),
});

const { countryNameToIso, validIsoCountries } = (() => {
  const map = new Map<string, string>([
    ["usa", "US"],
    ["u.s.a.", "US"],
    ["united states of america", "US"],
    ["uk", "GB"],
    ["u.k.", "GB"],
    ["great britain", "GB"],
    ["england", "GB"],
    ["uae", "AE"],
    ["u.a.e.", "AE"],
    ["ksa", "SA"],
  ]);
  const valid = new Set<string>();
  const displayLocales = ["en", "ar", "pl"].map((loc) => {
    try {
      return new Intl.DisplayNames([loc], { type: "region" });
    } catch {
      return null;
    }
  });
  for (let a = 65; a <= 90; a++) {
    for (let b = 65; b <= 90; b++) {
      const code = String.fromCharCode(a, b);
      let isRegion = false;
      for (const dn of displayLocales) {
        if (!dn) continue;
        try {
          const label = dn.of(code);
          if (label && label.toUpperCase() !== code && !/^unknown region/i.test(label)) {
            isRegion = true;
            map.set(label.trim().toLowerCase(), code);
          }
        } catch {
          // ignore non-region codes
        }
      }
      if (isRegion) valid.add(code);
    }
  }
  return { countryNameToIso: map, validIsoCountries: valid };
})();

export function resolveIsoCountryCode(rawCountry: string): string | null {
  const trimmed = rawCountry.trim();
  if (!trimmed) return null;
  const upper = trimmed.toUpperCase();
  if (/^[A-Z]{2}$/.test(upper) && validIsoCountries.has(upper)) {
    return upper;
  }
  return countryNameToIso.get(trimmed.toLowerCase()) ?? null;
}

export function createApiRouter(
  cfg: AppConfig,
  db: StoreDatabase,
  strictMutationLimiter: ReturnType<typeof import("express-rate-limit").rateLimit> | ((...args: any[]) => void)
): Router {
  const router = Router();
  const stripe = cfg.STRIPE_SECRET_KEY ? new Stripe(cfg.STRIPE_SECRET_KEY) : null;

  router.get("/health", (_req, res) => {
    res.json({
      status: "ok",
      service: "hurufe-store",
      timestamp: new Date().toISOString(),
    });
  });

  router.get("/config", (_req, res) => {
    res.json({
      brand: "HURUFÉ",
      product: SIGNATURE_PRODUCT,
      finishes: Object.values(FINISH_OPTIONS),
      scripts: Object.values(SCRIPT_OPTIONS),
      chains: Object.values(CHAIN_OPTIONS),
      paymentMode: stripe
        ? "stripe_checkout"
        : cfg.STRIPE_PAYMENT_LINK_URL
          ? "stripe_payment_link"
          : "atelier_reservation",
      legal: {
        entityName: cfg.LEGAL_ENTITY_NAME,
        crNumber: cfg.LEGAL_CR_NUMBER,
        vatNumber: cfg.LEGAL_VAT_NUMBER,
        address: cfg.LEGAL_ADDRESS,
        supportEmail: cfg.SUPPORT_EMAIL,
        instagramUrl: cfg.INSTAGRAM_URL,
      },
    });
  });

  router.post("/checkout/session", strictMutationLimiter, async (req, res) => {
    const parsed = checkoutSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: "Please check all required shipping, spelling, and legal consent fields.",
        details: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const { customer, items, locale } = parsed.data;

    let priced;
    try {
      priced = priceOrderItems(items);
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : "Invalid personalization request.",
      });
      return;
    }

    const orderRef = `HRF-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
    const lookupToken = crypto.randomBytes(24).toString("hex");
    const nowIso = new Date().toISOString();

    const initialMode = stripe
      ? "stripe_checkout"
      : cfg.STRIPE_PAYMENT_LINK_URL
        ? "stripe_link"
        : "atelier_reservation";

    db.createOrder({
      orderRef,
      lookupToken,
      status: initialMode === "atelier_reservation" ? "reserved" : "pending_payment",
      paymentProvider: initialMode,
      currency: SIGNATURE_PRODUCT.currency,
      subtotalHalalas: priced.subtotalHalalas,
      shippingHalalas: priced.shippingHalalas,
      totalHalalas: priced.totalHalalas,
      customerEmail: customer.email,
      customerName: `${customer.firstName} ${customer.lastName}`,
      customerPhone: customer.phone,
      shippingAddress: {
        addressLine1: customer.addressLine1,
        city: customer.city,
        postalCode: customer.postalCode,
        country: customer.country,
      },
      items: priced.pricedItems,
      consentTermsAt: nowIso,
      consentBespokeAt: nowIso,
      locale,
    });

    if (stripe) {
      const origin = cfg.APP_ORIGIN;
      const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = priced.pricedItems.map(
        (item) => ({
          quantity: item.quantity,
          price_data: {
            currency: "sar",
            unit_amount: item.unitPriceHalalas,
            product_data: {
              name: item.title,
              description: `Engraved Arabic Name: ${item.arabicName}`,
            },
          },
        })
      );

      if (priced.shippingHalalas > 0) {
        lineItems.push({
          quantity: 1,
          price_data: {
            currency: "sar",
            unit_amount: priced.shippingHalalas,
            product_data: {
              name: "Insured Atelier Courier Shipping",
            },
          },
        });
      }

      const fullName = `${customer.firstName} ${customer.lastName}`.trim();
      const itemsSummary = priced.pricedItems
        .map((i) => `${i.quantity}x ${i.arabicName} (${i.finish}, ${i.script}, ${i.chain})`)
        .join(" ; ");
      const orderMetadata: Record<string, string> = {
        order_ref: orderRef,
        arabic_names: priced.pricedItems.map((i) => i.arabicName).join(" | ").slice(0, 490),
        items_summary: itemsSummary.slice(0, 490),
        customer_name: fullName.slice(0, 490),
        customer_phone: customer.phone.slice(0, 490),
        shipping_address: `${customer.addressLine1}, ${customer.postalCode} ${customer.city}, ${customer.country}`.slice(
          0,
          490
        ),
        locale,
      };

      const isoCountry = resolveIsoCountryCode(customer.country);
      const shippingPayload: Stripe.Checkout.SessionCreateParams.PaymentIntentData.Shipping | undefined =
        isoCountry
          ? {
              name: fullName.slice(0, 200),
              phone: customer.phone.slice(0, 40),
              address: {
                line1: customer.addressLine1.slice(0, 200),
                city: customer.city.slice(0, 100),
                postal_code: customer.postalCode.slice(0, 24),
                country: isoCountry,
              },
            }
          : undefined;

      try {
        let stripeCustomerId: string | undefined;
        try {
          const existingCustomers = await stripe.customers.list({
            email: customer.email,
            limit: 1,
          });
          const customerParams: Stripe.CustomerCreateParams = {
            email: customer.email,
            name: fullName.slice(0, 200),
            phone: customer.phone.slice(0, 40),
            ...(shippingPayload ? { shipping: shippingPayload } : {}),
            metadata: { last_order_ref: orderRef },
          };
          if (existingCustomers.data.length > 0) {
            const updated = await stripe.customers.update(existingCustomers.data[0].id, {
              name: customerParams.name,
              phone: customerParams.phone,
              ...(shippingPayload ? { shipping: shippingPayload } : {}),
              metadata: customerParams.metadata,
            });
            stripeCustomerId = updated.id;
          } else {
            const created = await stripe.customers.create(customerParams);
            stripeCustomerId = created.id;
          }
        } catch (customerErr) {
          console.warn(
            "STRIPE_CUSTOMER_SYNC_WARN:",
            customerErr instanceof Error ? customerErr.message : String(customerErr)
          );
        }

        const session = await stripe.checkout.sessions.create({
          mode: "payment",
          ...(stripeCustomerId
            ? { customer: stripeCustomerId }
            : { customer_email: customer.email }),
          client_reference_id: orderRef,
          metadata: orderMetadata,
          payment_intent_data: {
            description: `${orderRef} — ${itemsSummary}`.slice(0, 350),
            metadata: orderMetadata,
            ...(shippingPayload ? { shipping: shippingPayload } : {}),
          },
          line_items: lineItems,
          success_url: `${origin}/?order=${encodeURIComponent(orderRef)}&token=${encodeURIComponent(
            lookupToken
          )}&checkout=success`,
          cancel_url: `${origin}/?order=${encodeURIComponent(orderRef)}&checkout=cancelled`,
        });

        db.attachStripeSession(orderRef, session.id);

        res.status(201).json({
          mode: "stripe_checkout",
          orderRef,
          lookupToken,
          redirectUrl: session.url,
          totals: {
            subtotalHalalas: priced.subtotalHalalas,
            shippingHalalas: priced.shippingHalalas,
            totalHalalas: priced.totalHalalas,
            currency: SIGNATURE_PRODUCT.currency,
          },
        });
        return;
      } catch (err) {
        const stripeMsg = err instanceof Error ? err.message : "Stripe checkout session failed.";
        console.error("STRIPE_CHECKOUT_ERROR:", stripeMsg);
        res.status(502).json({
          error: `Payment gateway error: ${stripeMsg}`,
        });
        return;
      }
    }

    if (cfg.STRIPE_PAYMENT_LINK_URL && priced.pricedItems.length === 1 && priced.pricedItems[0].quantity === 1) {
      const link = new URL(cfg.STRIPE_PAYMENT_LINK_URL);
      link.searchParams.set("prefilled_email", customer.email);
      link.searchParams.set("client_reference_id", orderRef);

      res.status(201).json({
        mode: "stripe_link",
        orderRef,
        lookupToken,
        redirectUrl: link.toString(),
        totals: {
          subtotalHalalas: priced.subtotalHalalas,
          shippingHalalas: priced.shippingHalalas,
          totalHalalas: priced.totalHalalas,
          currency: SIGNATURE_PRODUCT.currency,
        },
      });
      return;
    }

    res.status(201).json({
      mode: "atelier_reservation",
      orderRef,
      lookupToken,
      status: "reserved",
      totals: {
        subtotalHalalas: priced.subtotalHalalas,
        shippingHalalas: priced.shippingHalalas,
        totalHalalas: priced.totalHalalas,
        currency: SIGNATURE_PRODUCT.currency,
      },
      items: priced.pricedItems,
    });
  });

  router.get("/orders/:orderRef", (req, res) => {
    const orderRef = String(req.params.orderRef || "").trim();
    const token = String(req.query.token || "").trim();
    if (!orderRef || !token) {
      res.status(401).json({ error: "Order reference and access token are required." });
      return;
    }

    const order = db.getOrderAuthorized(orderRef, token);
    if (!order) {
      res.status(404).json({ error: "Order not found or invalid access token." });
      return;
    }

    res.json({
      orderRef: order.order_ref,
      status: order.status,
      paymentProvider: order.payment_provider,
      currency: order.currency,
      subtotalHalalas: order.subtotal_halalas,
      shippingHalalas: order.shipping_halalas,
      totalHalalas: order.total_halalas,
      items: JSON.parse(order.items_json),
      createdAt: order.created_at,
    });
  });

  router.post("/contact", strictMutationLimiter, (req, res) => {
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: "Please fill in your name, a valid email, and a message of at least 10 characters.",
      });
      return;
    }

    if (parsed.data.website.trim().length > 0) {
      res.status(400).json({ error: "Submission rejected." });
      return;
    }

    const referenceCode = `MSG-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    db.saveContactMessage({
      referenceCode,
      name: parsed.data.name,
      email: parsed.data.email,
      inquiryType: parsed.data.inquiryType,
      orderRef: parsed.data.orderRef || undefined,
      message: parsed.data.message,
      ip: req.ip || "unknown",
    });

    res.status(201).json({
      ok: true,
      referenceCode,
      message: "Your inquiry has been received by our Atelier Concierge.",
    });
  });

  router.post("/newsletter", strictMutationLimiter, (req, res) => {
    const parsed = newsletterSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: "Please enter a valid email address and confirm subscription consent.",
      });
      return;
    }

    if (parsed.data.website.trim().length > 0) {
      res.status(400).json({ error: "Submission rejected." });
      return;
    }

    const result = db.upsertNewsletter(parsed.data.email, parsed.data.locale);
    res.status(result.alreadySubscribed ? 200 : 201).json({
      ok: true,
      alreadySubscribed: result.alreadySubscribed,
      unsubscribeToken: result.unsubscribeToken,
    });
  });

  router.post("/newsletter/unsubscribe", strictMutationLimiter, (req, res) => {
    const token = String((req.body as { token?: unknown })?.token || "").trim();
    if (!token || token.length < 16) {
      res.status(400).json({ error: "Invalid unsubscribe token." });
      return;
    }
    const updated = db.unsubscribeNewsletter(token);
    if (!updated) {
      res.status(404).json({ error: "Subscription record not found." });
      return;
    }
    res.json({ ok: true });
  });

  router.post("/consent", (req, res) => {
    const parsed = consentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid consent payload." });
      return;
    }
    db.logConsent({
      consentId: parsed.data.consentId,
      necessary: parsed.data.necessary,
      analytics: parsed.data.analytics,
      marketing: parsed.data.marketing,
      policyVersion: parsed.data.policyVersion,
      ip: req.ip || "unknown",
      userAgent: req.get("User-Agent") || "unknown",
    });
    res.status(201).json({ ok: true });
  });

  return router;
}
