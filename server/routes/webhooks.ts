import type { Request, Response } from "express";
import Stripe from "stripe";
import type { AppConfig } from "../config.js";
import type { StoreDatabase } from "../db.js";

export function createStripeWebhookHandler(cfg: AppConfig, db: StoreDatabase) {
  const stripe = cfg.STRIPE_SECRET_KEY ? new Stripe(cfg.STRIPE_SECRET_KEY) : null;

  return (req: Request, res: Response) => {
    if (!stripe || !cfg.STRIPE_WEBHOOK_SECRET) {
      res.status(503).json({ error: "Stripe webhook is not configured." });
      return;
    }

    const sig = req.get("stripe-signature");
    if (!sig || !Buffer.isBuffer(req.body)) {
      res.status(400).json({ error: "Missing signature or raw payload." });
      return;
    }

    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(req.body, sig, cfg.STRIPE_WEBHOOK_SECRET);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Invalid webhook signature";
      res.status(400).json({ error: msg });
      return;
    }

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const orderRef = session.metadata?.order_ref;
        if (session.id) {
          const updated = db.updateOrderStatusByStripeSession(session.id, "paid");
          if (!updated && orderRef) {
            db.updateOrderStatusByRef(orderRef, "paid");
          }
        }
        break;
      }
      case "checkout.session.expired": {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.id) {
          db.updateOrderStatusByStripeSession(session.id, "cancelled");
        }
        break;
      }
      case "payment_intent.payment_failed": {
        const intent = event.data.object as Stripe.PaymentIntent;
        const orderRef = intent.metadata?.order_ref;
        if (orderRef) {
          db.updateOrderStatusByRef(orderRef, "failed");
        }
        break;
      }
      default:
        break;
    }

    res.json({ received: true });
  };
}
