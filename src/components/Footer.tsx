import React, { useState } from "react";
import { Check } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { subscribeNewsletter } from "../lib/api";
import type { LegalDocKey } from "../legal/legalDocuments";

export const Footer: React.FC = () => {
  const { t, locale, setActiveLegalDoc, setCookieModalOpen, serverConfig } = useStore();
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const openLegal = (key: LegalDocKey) => setActiveLegalDoc(key);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    if (!consent) {
      setStatus({
        kind: "err",
        text: locale === "ar" ? "يرجى تأكيد الموافقة البريدية أولاً." : "Please confirm email consent first.",
      });
      return;
    }
    setSubmitting(true);
    try {
      const res = await subscribeNewsletter({
        email,
        locale,
        consent: true,
        website: honeypot,
      });
      setStatus({
        kind: "ok",
        text: res.alreadySubscribed
          ? locale === "ar"
            ? "أنت مشترك بالفعل في رسائل حُروف."
            : "You are already subscribed to HURUFÉ dispatches."
          : locale === "ar"
            ? "مرحباً بك في الدار. تم تفعيل اشتراكك."
            : "Welcome to the Maison. You are subscribed.",
      });
      setEmail("");
      setConsent(false);
    } catch (err) {
      setStatus({
        kind: "err",
        text: err instanceof Error ? err.message : "Subscription failed.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#1A1514] text-[#FAF7F2] border-t border-[#2E2523] pt-16 pb-10">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 grid grid-cols-1 md:grid-cols-12 gap-12">
        {/* Brand Signature */}
        <div className="md:col-span-4 space-y-4">
          <div className="font-serif text-3xl tracking-[0.26em]">HURUFÉ</div>
          <p className="arabic-script text-xl text-[#EBD9BE] inline-block" lang="ar" dir="rtl">
            حُروف · اسمكِ، حكايتكِ
          </p>
          <p className="text-sm text-[#C2B7AA] max-w-xs">{t.footer.tagline}</p>
          {serverConfig?.legal && (
            <p className="text-xs text-[#9C9084] leading-relaxed">
              {serverConfig.legal.entityName}
              <br />
              {serverConfig.legal.address}
            </p>
          )}
        </div>

        {/* Navigation & Legal Links */}
        <div className="md:col-span-4 grid grid-cols-2 gap-6 text-sm">
          <div>
            <h3 className="text-xs uppercase tracking-[0.2em] text-[#EBD9BE] mb-4 font-sans">
              {locale === "ar" ? "الدار" : "Maison"}
            </h3>
            <ul className="space-y-2.5 text-[#C2B7AA]">
              <li><a href="#collection" className="hover:text-[#FAF7F2]">{t.nav.collection}</a></li>
              <li><a href="#atelier" className="hover:text-[#FAF7F2]">{t.nav.atelier}</a></li>
              <li><a href="#story" className="hover:text-[#FAF7F2]">{t.nav.story}</a></li>
              <li><a href="#faq" className="hover:text-[#FAF7F2]">{t.nav.faq}</a></li>
              <li><a href="#contact" className="hover:text-[#FAF7F2]">{t.nav.concierge}</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-[0.2em] text-[#EBD9BE] mb-4 font-sans">
              {t.footer.legalTitle}
            </h3>
            <ul className="space-y-2.5 text-[#C2B7AA]">
              <li><button type="button" onClick={() => openLegal("privacy")} className="hover:text-[#FAF7F2] text-start">{t.footer.links.privacy}</button></li>
              <li><button type="button" onClick={() => openLegal("terms")} className="hover:text-[#FAF7F2] text-start">{t.footer.links.terms}</button></li>
              <li><button type="button" onClick={() => openLegal("shipping")} className="hover:text-[#FAF7F2] text-start">{t.footer.links.shipping}</button></li>
              <li><button type="button" onClick={() => openLegal("returns")} className="hover:text-[#FAF7F2] text-start">{t.footer.links.returns}</button></li>
              <li><button type="button" onClick={() => openLegal("cookies")} className="hover:text-[#FAF7F2] text-start">{t.footer.links.cookies}</button></li>
              <li><button type="button" onClick={() => openLegal("imprint")} className="hover:text-[#FAF7F2] text-start">{t.footer.links.imprint}</button></li>
              <li><button type="button" onClick={() => openLegal("accessibility")} className="hover:text-[#FAF7F2] text-start">{t.footer.links.accessibility}</button></li>
              <li>
                <button
                  type="button"
                  onClick={() => setCookieModalOpen(true)}
                  className="text-[#EBD9BE] hover:underline underline-offset-4 text-start"
                >
                  {t.footer.links.cookiePrefs}
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Newsletter */}
        <div className="md:col-span-4 space-y-4">
          <h3 className="font-serif text-2xl text-[#FAF7F2]">{t.footer.newsletterTitle}</h3>
          <p className="text-xs text-[#C2B7AA] leading-relaxed">{t.footer.newsletterDesc}</p>

          <form onSubmit={handleSubscribe} className="space-y-3" noValidate>
            <input
              type="text"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden="true"
            />
            <div className="flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.footer.newsletterPlaceholder}
                aria-label={t.footer.newsletterPlaceholder}
                className="flex-1 bg-[#241D1B] border border-[#3B302C] px-3.5 py-2.5 text-sm text-[#FAF7F2] placeholder:text-[#9C9084] focus:border-[#EBD9BE] focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="bg-[#FAF7F2] hover:bg-[#EBD9BE] disabled:opacity-50 text-[#1A1514] px-5 py-2.5 text-xs uppercase tracking-[0.18em] font-medium transition-colors"
              >
                {t.footer.subscribeBtn}
              </button>
            </div>

            {/* Refined custom checkbox (no jarring white square) */}
            <label className="flex items-start gap-2.5 text-xs text-[#C2B7AA] cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center border transition-colors ${
                  consent
                    ? "border-[#EBD9BE] bg-[#EBD9BE] text-[#1A1514]"
                    : "border-[#5C4E47] bg-[#241D1B]"
                }`}
              >
                {consent && <Check className="h-3 w-3 stroke-[2.5]" />}
              </span>
              <span>{t.footer.newsletterConsent}</span>
            </label>

            {status && (
              <p
                role="status"
                className={`text-xs ${status.kind === "ok" ? "text-[#A7D4A3]" : "text-[#F0A093]"}`}
              >
                {status.text}
              </p>
            )}
          </form>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 sm:px-8 mt-14 pt-6 border-t border-[#2E2523] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9C9084]">
        <p>{locale === "ar" ? "© ٢٠٢٦ حُروف. جميع الحقوق محفوظة." : "© 2026 HURUFÉ. All rights reserved."}</p>
        <p>
          {locale === "ar"
            ? "دفع مشفّر بمعيار PCI-DSS · متوافق مع GDPR ونظام حماية البيانات الشخصية"
            : "PCI-DSS Level 1 Encrypted Checkout · GDPR & Saudi PDPL Compliant"}
        </p>
      </div>
    </footer>
  );
};
