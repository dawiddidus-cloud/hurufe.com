import React, { useEffect, useState } from "react";
import { ArrowLeft, Check, CheckCircle2, Copy, Lock, X } from "lucide-react";
import { FINISHES, SCRIPTS } from "../config/brand";
import { useStore } from "../context/StoreContext";
import { createCheckoutSession, type CheckoutResponse } from "../lib/api";

export const CheckoutModal: React.FC = () => {
  const {
    t,
    locale,
    cart,
    checkoutOpen,
    setCheckoutOpen,
    clearCart,
    showToast,
    subtotalSar,
    shippingSar,
    totalSar,
    formatPrice,
    setActiveLegalDoc,
  } = useStore();

  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("Saudi Arabia");
  const [phone, setPhone] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [bespokeAccepted, setBespokeAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [confirmed, setConfirmed] = useState<CheckoutResponse | null>(null);
  const [copiedToken, setCopiedToken] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const checkoutStatus = params.get("checkout");
    const orderRef = params.get("order");
    const lookupToken = params.get("token") || "";

    if (checkoutStatus === "success" && orderRef) {
      setConfirmed({
        mode: "stripe_checkout",
        orderRef,
        lookupToken,
        status: "paid",
        totals: {
          subtotalHalalas: 0,
          shippingHalalas: 0,
          totalHalalas: 0,
          currency: "SAR",
        },
      });
      clearCart();
      setCheckoutOpen(true);
      window.history.replaceState({}, "", window.location.pathname + window.location.hash);
    } else if (checkoutStatus === "cancelled") {
      showToast(t.checkout.cancelledToast);
      window.history.replaceState({}, "", window.location.pathname + window.location.hash);
    }
    // Run once on initial mount to process Stripe redirect return parameters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!checkoutOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCheckoutOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [checkoutOpen, setCheckoutOpen]);

  if (!checkoutOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!termsAccepted || !bespokeAccepted) {
      setErrorMsg(
        locale === "ar"
          ? "يرجى الموافقة على الشروط القانونية وسياسة التفصيل المخصّص."
          : "Please accept both required legal and bespoke acknowledgments."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await createCheckoutSession({
        locale,
        customer: {
          email,
          firstName,
          lastName,
          addressLine1,
          city,
          postalCode,
          country,
          phone,
        },
        consents: {
          termsAccepted: true,
          bespokePolicyAccepted: true,
        },
        items: cart.map((item) => ({
          productId: item.productId,
          arabicName: item.arabicName,
          script: item.script,
          finish: item.finish,
          chain: item.chain,
          quantity: item.quantity,
          spellingConfirmed: true,
        })),
      });

      if (res.redirectUrl) {
        window.location.href = res.redirectUrl;
        return;
      }

      setConfirmed(res);
      clearCart();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not initiate checkout.");
    } finally {
      setSubmitting(false);
    }
  };

  const closeAndReset = () => {
    setConfirmed(null);
    setCheckoutOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-[#FAF7F2] text-[#1E1A17]"
      role="dialog"
      aria-modal="true"
      aria-label={t.checkout.title}
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8 py-10">
        <div className="flex items-center justify-between border-b border-[#E0D7C9] pb-5 mb-8">
          <button
            type="button"
            onClick={closeAndReset}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#5B1F26] hover:text-[#1E1A17]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t.checkout.back}</span>
          </button>

          <button
            type="button"
            onClick={closeAndReset}
            className="grid h-9 w-9 place-items-center text-[#5F574F] hover:text-[#1E1A17]"
            aria-label="Close checkout"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {confirmed ? (
          <div className="max-w-xl mx-auto my-12 bg-[#FFFDF9] border border-[#E0D7C9] p-8 sm:p-10 text-center space-y-6 shadow-sm">
            <CheckCircle2 className="h-12 w-12 text-[#5B1F26] mx-auto" />
            <h2 className="font-serif text-4xl font-light text-[#1E1A17]">
              {confirmed.mode === "stripe_checkout"
                ? t.checkout.paidTitle
                : t.checkout.confirmedTitle}
            </h2>
            <p className="text-sm leading-relaxed text-[#5F574F]">
              {confirmed.mode === "stripe_checkout"
                ? t.checkout.paidBody
                : t.checkout.confirmedBody}
            </p>

            <div className="bg-[#FAF7F2] border border-[#DFD5C5] p-5 space-y-3 text-start text-sm">
              <div className="flex justify-between items-center gap-4">
                <span className="text-[#5F574F]">{t.checkout.referenceLabel}</span>
                <span data-testid="order-ref-output" className="font-mono text-[#5B1F26] font-medium">
                  {confirmed.orderRef}
                </span>
              </div>
              {confirmed.lookupToken && (
                <div className="space-y-1.5 border-t border-[#E0D7C9] pt-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#5F574F]">{t.checkout.tokenLabel}</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(confirmed.lookupToken).catch(() => {});
                        setCopiedToken(true);
                        setTimeout(() => setCopiedToken(false), 2000);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs text-[#5B1F26] font-medium hover:underline"
                    >
                      {copiedToken ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>
                        {copiedToken
                          ? locale === "ar"
                            ? "تم النسخ"
                            : "Copied"
                          : locale === "ar"
                            ? "نسخ الرمز"
                            : "Copy"}
                      </span>
                    </button>
                  </div>
                  <div className="font-mono text-xs text-[#423C35] break-all select-all bg-[#FFFDF9] p-2.5 border border-[#E0D7C9]">
                    {confirmed.lookupToken}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={closeAndReset}
              className="bg-[#5B1F26] text-[#FAF7F2] px-8 py-3.5 text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#421419] transition-colors"
            >
              {locale === "ar" ? "العودة إلى حُروف" : "Return to HURUFÉ"}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Shipping & Consent Form */}
            <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-4" noValidate>
              <h2 className="font-serif text-4xl font-light text-[#1E1A17] mb-2">
                {t.checkout.title}
              </h2>

              <div>
                <label
                  htmlFor="checkout-email"
                  className="block text-[11px] uppercase tracking-[0.16em] text-[#85663E] font-medium mb-1.5"
                >
                  {t.checkout.emailLabel}
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  required
                  placeholder="client@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#FFFDF9] border border-[#D4C8B8] px-4 py-3 text-sm text-[#1E1A17] focus:border-[#5B1F26] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="checkout-first"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#85663E] font-medium mb-1.5"
                  >
                    {t.checkout.firstName}
                  </label>
                  <input
                    id="checkout-first"
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder={t.checkout.firstName}
                    className="w-full bg-[#FFFDF9] border border-[#D4C8B8] px-4 py-3 text-sm text-[#1E1A17] focus:border-[#5B1F26] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="checkout-last"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#85663E] font-medium mb-1.5"
                  >
                    {t.checkout.lastName}
                  </label>
                  <input
                    id="checkout-last"
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder={t.checkout.lastName}
                    className="w-full bg-[#FFFDF9] border border-[#D4C8B8] px-4 py-3 text-sm text-[#1E1A17] focus:border-[#5B1F26] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="checkout-addr"
                  className="block text-[11px] uppercase tracking-[0.16em] text-[#85663E] font-medium mb-1.5"
                >
                  {t.checkout.address}
                </label>
                <input
                  id="checkout-addr"
                  type="text"
                  required
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  placeholder={t.checkout.address}
                  className="w-full bg-[#FFFDF9] border border-[#D4C8B8] px-4 py-3 text-sm text-[#1E1A17] focus:border-[#5B1F26] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="checkout-city"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#85663E] font-medium mb-1.5"
                  >
                    {t.checkout.city}
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder={t.checkout.city}
                    className="w-full bg-[#FFFDF9] border border-[#D4C8B8] px-4 py-3 text-sm text-[#1E1A17] focus:border-[#5B1F26] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="checkout-zip"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#85663E] font-medium mb-1.5"
                  >
                    {t.checkout.postalCode}
                  </label>
                  <input
                    id="checkout-zip"
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder={t.checkout.postalCode}
                    className="w-full bg-[#FFFDF9] border border-[#D4C8B8] px-4 py-3 text-sm text-[#1E1A17] focus:border-[#5B1F26] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="checkout-country"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#85663E] font-medium mb-1.5"
                  >
                    {t.checkout.country}
                  </label>
                  <input
                    id="checkout-country"
                    type="text"
                    required
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder={t.checkout.country}
                    className="w-full bg-[#FFFDF9] border border-[#D4C8B8] px-4 py-3 text-sm text-[#1E1A17] focus:border-[#5B1F26] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="block text-[11px] uppercase tracking-[0.16em] text-[#85663E] font-medium mb-1.5"
                  >
                    {t.checkout.phone}
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t.checkout.phone}
                    className="w-full bg-[#FFFDF9] border border-[#D4C8B8] px-4 py-3 text-sm text-[#1E1A17] focus:border-[#5B1F26] focus:outline-none"
                  />
                </div>
              </div>

              {/* Mandatory Legal & Bespoke Consents */}
              <div className="space-y-3 pt-3 border-t border-[#E0D7C9]">
                <label className="flex items-start gap-2.5 text-xs text-[#2C2621] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-0.5 accent-[#5B1F26]"
                  />
                  <span>
                    {t.checkout.termsConsent}{" "}
                    <button
                      type="button"
                      onClick={() => setActiveLegalDoc("terms")}
                      className="text-[#5B1F26] font-medium underline"
                    >
                      {locale === "ar" ? "(قراءة الشروط)" : "(Read Terms)"}
                    </button>
                  </span>
                </label>

                <label className="flex items-start gap-2.5 text-xs text-[#2C2621] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bespokeAccepted}
                    onChange={(e) => setBespokeAccepted(e.target.checked)}
                    className="mt-0.5 accent-[#5B1F26]"
                  />
                  <span>{t.checkout.bespokeConsent}</span>
                </label>
              </div>

              <div className="flex items-start gap-2.5 text-xs text-[#5F574F] bg-[#F1EAE0] border border-[#DFD5C5] p-3.5">
                <Lock className="h-4 w-4 text-[#5B1F26] shrink-0 mt-0.5" />
                <p>{t.checkout.securityNote}</p>
              </div>

              {errorMsg && (
                <p className="text-xs text-[#9E2A2B]" role="alert">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || cart.length === 0}
                className="w-full bg-[#5B1F26] hover:bg-[#421419] disabled:opacity-50 text-[#FAF7F2] py-4 text-xs uppercase tracking-[0.22em] font-medium transition-colors"
              >
                {submitting ? t.checkout.submitting : t.checkout.submitPay}
              </button>
            </form>

            {/* Summary Column */}
            <div className="lg:col-span-5 bg-[#FFFDF9] border border-[#E0D7C9] p-6 sm:p-8 h-fit space-y-5 shadow-xs">
              <h3 className="font-serif text-2xl text-[#1E1A17]">{t.checkout.summaryTitle}</h3>

              <div className="divide-y divide-[#EAE2D4]">
                {cart.map((item) => {
                  const finish = FINISHES.find((f) => f.id === item.finish);
                  const script = SCRIPTS.find((s) => s.id === item.script);
                  return (
                    <div key={item.key} className="py-3 flex justify-between gap-4 text-sm">
                      <div>
                        <div className="flex items-center gap-2">
                          <span>{item.quantity} ×</span>
                          <span className="arabic-script text-lg text-[#5B1F26]" dir="rtl" lang="ar">
                            {item.arabicName}
                          </span>
                        </div>
                        <p className="text-xs text-[#5F574F]">
                          {locale === "ar" ? finish?.labelAr : finish?.labelEn} ·{" "}
                          {locale === "ar" ? script?.labelAr : script?.labelEn} · {item.chain}
                        </p>
                      </div>
                      <span className="font-medium text-[#1E1A17]">
                        {formatPrice(item.unitPriceSar * item.quantity)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2 border-t border-[#E0D7C9] pt-4 text-sm">
                <div className="flex justify-between text-[#5F574F]">
                  <span>{t.bag.subtotal}</span>
                  <span>{formatPrice(subtotalSar)}</span>
                </div>
                <div className="flex justify-between text-[#5F574F]">
                  <span>{t.bag.shipping}</span>
                  <span>
                    {shippingSar === 0
                      ? locale === "ar"
                        ? "مجاني"
                        : "Free"
                      : formatPrice(shippingSar)}
                  </span>
                </div>
                <div className="flex justify-between text-lg font-medium text-[#1E1A17] pt-2 border-t border-[#EAE2D4]">
                  <span>{t.bag.total}</span>
                  <span className="text-[#5B1F26]">{formatPrice(totalSar)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
