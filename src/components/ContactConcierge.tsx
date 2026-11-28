import React, { useState } from "react";
import { Clock, Mail, Send } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { submitContactInquiry } from "../lib/api";

export const ContactConcierge: React.FC = () => {
  const { t, locale, serverConfig } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [inquiryType, setInquiryType] = useState<
    "spelling_check" | "order_support" | "bespoke_request" | "press_general"
  >("spelling_check");
  const [orderRef, setOrderRef] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const supportEmail = serverConfig?.legal.supportEmail || "dawiddidus@gmail.com";
  const instagramUrl = serverConfig?.legal.instagramUrl || "https://instagram.com/hurufe.jewellery";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    setSubmitting(true);
    try {
      const res = await submitContactInquiry({
        name,
        email,
        inquiryType,
        orderRef: orderRef || undefined,
        message,
        website,
      });
      setStatus({
        kind: "ok",
        text: `${t.contact.successMsg}: ${res.referenceCode}`,
      });
      setName("");
      setEmail("");
      setOrderRef("");
      setMessage("");
    } catch (err) {
      setStatus({
        kind: "err",
        text: err instanceof Error ? err.message : "Could not send message.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="bg-[#FAF7F2] text-[#1E1A17] py-24 sm:py-32 border-t border-[#E0D7C9]"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-6">
          <p className="text-xs uppercase tracking-[0.24em] text-[#85663E] font-medium">
            {t.contact.eyebrow}
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl font-light text-[#1E1A17] leading-[1.08]">
            {t.contact.title}
          </h2>
          <div className="h-px w-16 bg-[#5B1F26]" />
          <p className="text-base leading-relaxed text-[#5F574F]">{t.contact.lead}</p>

          <div className="pt-4 space-y-3 text-sm text-[#423C35] border-t border-[#E0D7C9]">
            <div className="flex items-center gap-2.5 text-xs uppercase tracking-[0.14em] text-[#85663E]">
              <Clock className="h-4 w-4 text-[#5B1F26]" />
              <span>
                {locale === "ar"
                  ? "مكتب الرياض · الرد عادةً خلال ٤ ساعات عمل"
                  : "Riyadh Atelier Desk · Typical reply within 4 business hours"}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-[#5B1F26]" />
              <a
                href={`mailto:${supportEmail}`}
                className="hover:text-[#5B1F26] underline underline-offset-4"
              >
                {supportEmail}
              </a>
            </div>
            <div>
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#5B1F26] font-medium hover:underline underline-offset-4"
              >
                Instagram · @hurufe.jewellery
              </a>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 space-y-4 bg-[#FFFDF9] border border-[#E0D7C9] p-6 sm:p-8 shadow-[0_18px_45px_-28px_rgba(30,26,23,0.16)]"
          noValidate
        >
          <input
            type="text"
            name="website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            className="hidden"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="contact-name"
                className="block text-[11px] uppercase tracking-[0.16em] text-[#85663E] mb-1.5"
              >
                {t.contact.namePlaceholder}
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.contact.namePlaceholder}
                className="w-full bg-[#FAF7F2] border border-[#D4C8B8] px-4 py-3 text-sm text-[#1E1A17] placeholder:text-[#786F65] focus:border-[#5B1F26] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="block text-[11px] uppercase tracking-[0.16em] text-[#85663E] mb-1.5"
              >
                {t.contact.emailPlaceholder}
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.contact.emailPlaceholder}
                className="w-full bg-[#FAF7F2] border border-[#D4C8B8] px-4 py-3 text-sm text-[#1E1A17] placeholder:text-[#786F65] focus:border-[#5B1F26] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="contact-inquiry"
                className="block text-[11px] uppercase tracking-[0.16em] text-[#85663E] mb-1.5"
              >
                {t.contact.inquiryLabel}
              </label>
              <select
                id="contact-inquiry"
                value={inquiryType}
                onChange={(e) =>
                  setInquiryType(
                    e.target.value as
                      | "spelling_check"
                      | "order_support"
                      | "bespoke_request"
                      | "press_general"
                  )
                }
                className="w-full bg-[#FAF7F2] border border-[#D4C8B8] px-4 py-3 text-sm text-[#1E1A17] focus:border-[#5B1F26] focus:outline-none"
              >
                <option value="spelling_check">{t.contact.inquiries.spelling_check}</option>
                <option value="bespoke_request">{t.contact.inquiries.bespoke_request}</option>
                <option value="order_support">{t.contact.inquiries.order_support}</option>
                <option value="press_general">{t.contact.inquiries.press_general}</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="contact-order"
                className="block text-[11px] uppercase tracking-[0.16em] text-[#85663E] mb-1.5"
              >
                {t.contact.orderPlaceholder}
              </label>
              <input
                id="contact-order"
                type="text"
                value={orderRef}
                onChange={(e) => setOrderRef(e.target.value)}
                placeholder="HRF-..."
                className="w-full bg-[#FAF7F2] border border-[#D4C8B8] px-4 py-3 text-sm text-[#1E1A17] placeholder:text-[#786F65] focus:border-[#5B1F26] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="contact-message"
              className="block text-[11px] uppercase tracking-[0.16em] text-[#85663E] mb-1.5"
            >
              {locale === "ar" ? "الرسالة" : "Message"}
            </label>
            <textarea
              id="contact-message"
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t.contact.messagePlaceholder}
              className="w-full bg-[#FAF7F2] border border-[#D4C8B8] px-4 py-3 text-sm text-[#1E1A17] placeholder:text-[#786F65] focus:border-[#5B1F26] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2.5 bg-[#5B1F26] hover:bg-[#421419] disabled:opacity-50 text-[#FAF7F2] px-8 py-4 text-xs uppercase tracking-[0.2em] font-medium transition-colors w-full sm:w-auto"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{submitting ? t.contact.sending : t.contact.submitBtn}</span>
          </button>

          {status && (
            <p
              role="status"
              className={`text-sm pt-1 ${
                status.kind === "ok" ? "text-[#265336]" : "text-[#9E2A2B]"
              }`}
            >
              {status.text}
            </p>
          )}
        </form>
      </div>
    </section>
  );
};
