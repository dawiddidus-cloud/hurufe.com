# HURUFÉ Production Launch Checklist

Before pointing `hurufe.com` DNS to production and accepting live payments, complete these merchant-specific items in your production `.env`:

1. **Merchant Legal Entity Variables** (automatically populates Imprint, Terms & Conditions, and Privacy Policy):
   - `LEGAL_ENTITY_NAME` — Official registered company or sole-proprietorship name
   - `LEGAL_CR_NUMBER` — Commercial Registration (CR) / company number
   - `LEGAL_VAT_NUMBER` — Tax / VAT registration number (or `"Not VAT Registered"` if below threshold)
   - `LEGAL_ADDRESS` — Registered physical business street address
   - `SUPPORT_EMAIL` — Monitored customer & privacy email (e.g. `concierge@hurufe.com`)

2. **Cryptographic & Domain Variables**:
   - `APP_ORIGIN=https://hurufe.com`
   - `IP_HASH_SALT` — Generate with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

3. **Stripe Payment Integration**:
   - Set `STRIPE_SECRET_KEY=sk_live_...` and `STRIPE_WEBHOOK_SECRET=whsec_...`
   - Register webhook endpoint `https://hurufe.com/api/webhooks/stripe` in Stripe Dashboard listening to `checkout.session.completed`, `checkout.session.expired`, and `payment_intent.payment_failed`.
   - Confirm SKU price (`189.00 SAR` base, `169.00 SAR` Sterling Silver, `+15.00 SAR` 50cm chain) matches your accounting & shipping rate table in `server/catalog.ts`.

4. **Email Notifications (Optional Enhancement)**:
   - Contact inquiries, newsletter subscriptions, and orders are persisted safely in SQLite (`DB_PATH`). Connect an SMTP/Resend transactional relay in `server/routes/api.ts` if you want instant email dispatches on order confirmation and contact forms.

5. **Deploying to Vercel**:
   - Connect the `dawiddidus-cloud/hurufe.com` repository in Vercel (`main` branch). Vercel automatically detects `vercel.json` (`dist/client` static output + `api/[...path].ts` Express serverless function on Node 24.x).
   - Set environment variables in **Vercel Project Settings -> Environment Variables**: `APP_ORIGIN` (e.g. `https://hurufe.com`), `IP_HASH_SALT`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and your `LEGAL_*` entity variables.
   - Note on serverless persistence: When running on Vercel (`VERCEL=1`), SQLite defaults to `/tmp/hurufe.sqlite` (ephemeral across cold starts). Stripe holds authoritative paid order records and receipts; for permanent serverless inquiry/order database storage at scale, swap `StoreDatabase` in `server/db.ts` to Postgres (Neon/Supabase) or Turso (`libsql`).

