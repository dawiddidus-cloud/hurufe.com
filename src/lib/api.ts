import type { ChainId, FinishId, Locale, ScriptId } from "../config/brand";

export interface PublicServerConfig {
  brand: string;
  paymentMode: "stripe_checkout" | "stripe_payment_link" | "atelier_reservation";
  legal: {
    entityName: string;
    crNumber: string;
    vatNumber: string;
    address: string;
    supportEmail: string;
    instagramUrl: string;
  };
}

export interface CheckoutPayload {
  locale: Locale;
  customer: {
    email: string;
    firstName: string;
    lastName: string;
    addressLine1: string;
    city: string;
    postalCode: string;
    country: string;
    phone: string;
  };
  consents: {
    termsAccepted: true;
    bespokePolicyAccepted: true;
  };
  items: {
    productId: string;
    arabicName: string;
    script: ScriptId;
    finish: FinishId;
    chain: ChainId;
    quantity: number;
    spellingConfirmed: true;
  }[];
}

export interface CheckoutResponse {
  mode: "stripe_checkout" | "stripe_link" | "atelier_reservation";
  orderRef: string;
  lookupToken: string;
  redirectUrl?: string;
  status?: string;
  totals: {
    subtotalHalalas: number;
    shippingHalalas: number;
    totalHalalas: number;
    currency: string;
  };
}

async function apiRequest<T>(url: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers || {});
  headers.set("X-Requested-With", "HURUFE-Storefront");
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(url, { ...init, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || "Request failed. Please try again.");
  }
  return data as T;
}

export function fetchPublicConfig() {
  return apiRequest<PublicServerConfig>("/api/config", { method: "GET" });
}

export function createCheckoutSession(payload: CheckoutPayload) {
  return apiRequest<CheckoutResponse>("/api/checkout/session", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function submitContactInquiry(payload: {
  name: string;
  email: string;
  inquiryType: "spelling_check" | "order_support" | "bespoke_request" | "press_general";
  orderRef?: string;
  message: string;
  website?: string;
}) {
  return apiRequest<{ ok: true; referenceCode: string; message: string }>("/api/contact", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function subscribeNewsletter(payload: {
  email: string;
  locale: Locale;
  consent: true;
  website?: string;
}) {
  return apiRequest<{ ok: true; alreadySubscribed: boolean }>("/api/newsletter", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function recordConsentLog(payload: {
  consentId: string;
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  policyVersion: string;
}) {
  return apiRequest<{ ok: true }>("/api/consent", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
