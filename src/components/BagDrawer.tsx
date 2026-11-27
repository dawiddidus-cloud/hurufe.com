import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import {
  FINISHES,
  FREE_SHIPPING_THRESHOLD_SAR,
  SCRIPTS,
} from "../config/brand";
import { useStore } from "../context/StoreContext";
import { PendantPreview } from "./PendantPreview";

export const BagDrawer: React.FC = () => {
  const {
    t,
    locale,
    cart,
    bagOpen,
    setBagOpen,
    setCheckoutOpen,
    updateQty,
    removeItem,
    subtotalSar,
    shippingSar,
    totalSar,
    formatPrice,
  } = useStore();

  useEffect(() => {
    if (!bagOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBagOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [bagOpen, setBagOpen]);

  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD_SAR - subtotalSar);
  const progressPct = Math.min(100, (subtotalSar / FREE_SHIPPING_THRESHOLD_SAR) * 100);
  const slideOffset = locale === "ar" ? "-100%" : "100%";

  return (
    <AnimatePresence>
      {bagOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={t.bag.title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 bg-[#1E1A17]/45 backdrop-blur-xs"
            onClick={() => setBagOpen(false)}
          />

          <motion.aside
            initial={{ x: slideOffset }}
            animate={{ x: 0 }}
            exit={{ x: slideOffset }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAF7F2] text-[#1E1A17] border-s border-[#E0D7C9] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E0D7C9] px-6 py-5 bg-[#FFFDF9]">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-4 w-4 text-[#5B1F26]" />
                <h2 className="font-serif text-2xl text-[#1E1A17]">{t.bag.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setBagOpen(false)}
                className="grid h-9 w-9 place-items-center text-[#5F574F] hover:text-[#1E1A17]"
                aria-label={locale === "ar" ? "إغلاق الحقيبة" : "Close bag"}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Free Shipping Progress */}
            {cart.length > 0 && (
              <div className="bg-[#F1EAE0] px-6 py-3.5 border-b border-[#E0D7C9]">
                <p className="text-xs text-[#5B1F26] font-medium mb-2">
                  {remainingForFree === 0
                    ? t.bag.freeShippingUnlocked
                    : t.bag.freeShippingRemaining.replace("{amount}", formatPrice(remainingForFree))}
                </p>
                <div className="h-1 w-full bg-[#DED4C5] overflow-hidden">
                  <div
                    className="h-full bg-[#5B1F26] transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}

            {/* Line Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#E4DCCE]">
              {cart.length === 0 ? (
                <div className="py-20 text-center space-y-4">
                  <p className="text-sm text-[#5F574F] leading-relaxed">{t.bag.empty}</p>
                  <a
                    href="#atelier"
                    onClick={() => setBagOpen(false)}
                    className="inline-block border border-[#5B1F26] px-6 py-3 text-xs uppercase tracking-[0.2em] text-[#5B1F26] hover:bg-[#5B1F26] hover:text-[#FAF7F2] transition-colors"
                  >
                    {t.hero.ctaPrimary}
                  </a>
                </div>
              ) : (
                cart.map((item) => {
                  const finish = FINISHES.find((f) => f.id === item.finish);
                  const script = SCRIPTS.find((s) => s.id === item.script);
                  return (
                    <div key={item.key} className="py-5 flex gap-4">
                      <div className="w-20 shrink-0 border border-[#D8CEBE] overflow-hidden">
                        <PendantPreview
                          arabicName={item.arabicName}
                          scriptId={item.script}
                          finishId={item.finish}
                          chainId={item.chain}
                          locale={locale}
                          compact
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <span
                            className="arabic-script text-xl text-[#5B1F26]"
                            dir="rtl"
                            lang="ar"
                          >
                            {item.arabicName}
                          </span>
                          <span className="text-sm font-medium text-[#1E1A17]">
                            {formatPrice(item.unitPriceSar * item.quantity)}
                          </span>
                        </div>

                        <p className="text-xs text-[#5F574F] mt-1">
                          {locale === "ar" ? finish?.labelAr : finish?.labelEn} ·{" "}
                          {locale === "ar" ? script?.labelAr : script?.labelEn} · {item.chain}
                        </p>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-[#D4C8B8] bg-[#FFFDF9]">
                            <button
                              type="button"
                              onClick={() => updateQty(item.key, -1)}
                              className="h-7 w-7 grid place-items-center text-[#5F574F] hover:text-[#1E1A17]"
                              aria-label={locale === "ar" ? "تقليل الكمية" : "Decrease quantity"}
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-7 text-center text-xs text-[#1E1A17]">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateQty(item.key, 1)}
                              className="h-7 w-7 grid place-items-center text-[#5F574F] hover:text-[#1E1A17]"
                              aria-label={locale === "ar" ? "زيادة الكمية" : "Increase quantity"}
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(item.key)}
                            className="inline-flex items-center gap-1 text-xs text-[#5F574F] hover:text-[#9E2A2B]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>{t.bag.remove}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer Totals */}
            <div className="border-t border-[#E0D7C9] bg-[#FFFDF9] p-6 space-y-4">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-[#5F574F]">
                  <span>{t.bag.subtotal}</span>
                  <span>{formatPrice(subtotalSar)}</span>
                </div>
                <div className="flex justify-between text-[#5F574F]">
                  <span>{t.bag.shipping}</span>
                  <span>
                    {cart.length === 0
                      ? "—"
                      : shippingSar === 0
                        ? locale === "ar"
                          ? "مجاني"
                          : "Free"
                        : formatPrice(shippingSar)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-medium text-[#1E1A17] pt-2 border-t border-[#E4DCCE]">
                  <span>{t.bag.total}</span>
                  <span className="text-[#5B1F26]">{formatPrice(totalSar)}</span>
                </div>
              </div>

              <button
                type="button"
                disabled={cart.length === 0}
                data-testid="proceed-checkout-btn"
                onClick={() => {
                  setBagOpen(false);
                  setCheckoutOpen(true);
                }}
                className="w-full bg-[#5B1F26] hover:bg-[#421419] disabled:opacity-40 text-[#FAF7F2] py-3.5 text-xs uppercase tracking-[0.2em] font-medium transition-colors"
              >
                {t.bag.checkoutBtn}
              </button>

              <button
                type="button"
                onClick={() => setBagOpen(false)}
                className="w-full border border-[#D4C8B8] bg-[#FAF7F2] hover:border-[#5B1F26] text-[#1E1A17] py-3 text-xs uppercase tracking-[0.2em] transition-colors"
              >
                {t.bag.continueBtn}
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
