import React, { useEffect, useState } from "react";
import { Check, Delete, Keyboard, MessageCircle, Minus, Plus, RotateCcw, Ruler, Sparkles } from "lucide-react";
import {
  CHAINS,
  FINISHES,
  FREE_SHIPPING_THRESHOLD_SAR,
  INSPIRATION_NAMES,
  SCRIPTS,
  type ChainId,
  type FinishId,
  type ScriptId,
} from "../config/brand";
import { computeUnitPriceSar, useStore } from "../context/StoreContext";
import { ARABIC_KEYBOARD_ROWS, isValidArabicName } from "../lib/arabic";
import { PendantPreview } from "./PendantPreview";

export const AtelierStudio: React.FC = () => {
  const {
    t,
    locale,
    formatPrice,
    addToBag,
    setBagOpen,
    showToast,
    atelierPresetName,
    atelierPresetFinish,
  } = useStore();

  const [name, setName] = useState(atelierPresetName || "نور");
  const [scriptId, setScriptId] = useState<ScriptId>("naskh");
  const [finishId, setFinishId] = useState<FinishId>("gold_18k_vermeil");
  const [chainId, setChainId] = useState<ChainId>("45cm");
  const [viewMode, setViewMode] = useState<"tray" | "neckline">("tray");
  const [quantity, setQuantity] = useState(1);
  const [spellingConfirmed, setSpellingConfirmed] = useState(false);
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (atelierPresetName) {
      setName(atelierPresetName);
      setSpellingConfirmed(false);
    }
  }, [atelierPresetName]);

  useEffect(() => {
    if (atelierPresetFinish) {
      setFinishId(atelierPresetFinish);
    }
  }, [atelierPresetFinish]);

  const charCount = [...name.trim()].length;
  const validArabic = isValidArabicName(name);
  const unitPriceSar = computeUnitPriceSar(finishId, chainId);
  const lineTotalSar = unitPriceSar * quantity;
  const activeChain = CHAINS.find((c) => c.id === chainId) ?? CHAINS[1];

  const handleAdd = () => {
    setErrorMsg("");
    if (!validArabic) {
      setErrorMsg(t.atelier.errArabicOnly);
      return;
    }
    if (!spellingConfirmed) {
      setErrorMsg(t.atelier.errConfirmRequired);
      return;
    }
    addToBag({
      arabicName: name.trim().replace(/\s+/g, " "),
      script: scriptId,
      finish: finishId,
      chain: chainId,
      quantity,
      spellingConfirmed: true,
    });
    showToast(t.atelier.addedToast);
    setBagOpen(true);
  };

  const appendChar = (ch: string) => {
    setName((prev) => (prev.length >= 20 ? prev : prev + ch));
    setSpellingConfirmed(false);
    setErrorMsg("");
  };

  const backspace = () => {
    setName((prev) => prev.slice(0, -1));
    setSpellingConfirmed(false);
  };

  return (
    <section
      id="atelier"
      className="bg-[#FAF7F2] text-[#1E1A17] py-20 sm:py-28 border-t border-[#E0D7C9]"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs uppercase tracking-[0.24em] text-[#85663E] font-medium">
            {t.atelier.eyebrow}
          </p>
          <h2 className="mt-3 font-serif text-4xl sm:text-5xl lg:text-6xl font-light text-[#1E1A17]">
            {t.atelier.title}
          </h2>
          <p className="mt-4 text-base text-[#5F574F] leading-relaxed">{t.atelier.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Live Metallic Preview Stage */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-4">
            {/* Preview Mode Toggle (Velvet Tray vs Neckline Scale) */}
            <div className="flex items-center justify-between gap-2">
              <div
                role="tablist"
                aria-label={locale === "ar" ? "وضع المعاينة" : "Preview stage mode"}
                className="inline-flex border border-[#D8CEBE] bg-[#FFFDF9] p-0.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === "tray"}
                  onClick={() => setViewMode("tray")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] transition-colors ${
                    viewMode === "tray"
                      ? "bg-[#5B1F26] text-[#FAF7F2]"
                      : "text-[#5F574F] hover:text-[#1E1A17]"
                  }`}
                >
                  <Sparkles className="h-3 w-3" />
                  <span>{locale === "ar" ? "عرض المخمل" : "Velvet Tray"}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === "neckline"}
                  onClick={() => setViewMode("neckline")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] transition-colors ${
                    viewMode === "neckline"
                      ? "bg-[#5B1F26] text-[#FAF7F2]"
                      : "text-[#5F574F] hover:text-[#1E1A17]"
                  }`}
                >
                  <Ruler className="h-3 w-3" />
                  <span>{locale === "ar" ? "مقاس العنق" : "Neckline Scale"}</span>
                </button>
              </div>
              <span className="text-[11px] text-[#5F574F] hidden sm:inline">
                {locale === "ar" ? "معاينة فورية بدقة" : "Live proportion study"}
              </span>
            </div>

            <PendantPreview
              arabicName={name}
              scriptId={scriptId}
              finishId={finishId}
              chainId={chainId}
              locale={locale}
              viewMode={viewMode}
            />

            {/* Curated Arabic Inspiration Chips */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[11px] uppercase tracking-[0.18em] text-[#5F574F] me-1">
                {t.atelier.inspirationLabel}:
              </span>
              {INSPIRATION_NAMES.map((preset) => (
                <button
                  key={preset.ar}
                  type="button"
                  onClick={() => {
                    setName(preset.ar);
                    setSpellingConfirmed(false);
                    setErrorMsg("");
                  }}
                  className={`px-3 py-1.5 border text-xs transition-colors flex items-center gap-2 ${
                    name.trim() === preset.ar
                      ? "border-[#5B1F26] bg-[#5B1F26]/[0.06] text-[#1E1A17]"
                      : "border-[#D8CEBF] bg-[#FFFDF9] text-[#4B443D] hover:border-[#5B1F26]"
                  }`}
                >
                  <span className="arabic-script text-sm text-[#5B1F26] font-medium" dir="rtl" lang="ar">
                    {preset.ar}
                  </span>
                  <span className="text-[11px] text-[#5F574F]">{preset.translit}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Configuration Controls */}
          <div className="lg:col-span-6 space-y-7 bg-[#FFFDF9] border border-[#E0D7C9] p-6 sm:p-8 shadow-[0_18px_45px_-28px_rgba(30,26,23,0.18)]">
            {/* Step 1: Arabic Name Input */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <label
                  htmlFor="atelier-arabic-input"
                  className="text-xs uppercase tracking-[0.2em] text-[#85663E] font-medium"
                >
                  {t.atelier.inputLabel}
                </label>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-mono text-[#5F574F]">{charCount} / 20</span>
                  <button
                    type="button"
                    onClick={() => setShowKeyboard((v) => !v)}
                    aria-expanded={showKeyboard}
                    className="inline-flex items-center gap-1.5 text-xs text-[#5B1F26] hover:text-[#421419] underline underline-offset-4"
                  >
                    <Keyboard className="h-3.5 w-3.5" />
                    <span>{t.atelier.keyboardToggle}</span>
                  </button>
                </div>
              </div>

              <input
                id="atelier-arabic-input"
                type="text"
                dir="rtl"
                lang="ar"
                maxLength={20}
                autoComplete="off"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSpellingConfirmed(false);
                  setErrorMsg("");
                }}
                placeholder={t.atelier.inputPlaceholder}
                className="arabic-script w-full bg-[#FAF7F2] border border-[#D4C8B8] px-4 py-3.5 text-center text-2xl sm:text-3xl text-[#1E1A17] focus:border-[#5B1F26] focus:outline-none"
              />

              {name.trim().length > 0 && !validArabic && (
                <p className="mt-2 text-xs text-[#9E2A2B]" role="alert">
                  {t.atelier.errArabicOnly}
                </p>
              )}

              {/* Virtual On-Screen Arabic Keyboard */}
              {showKeyboard && (
                <div
                  className="mt-3 p-3 bg-[#F1EAE0] border border-[#D8CEBF] space-y-1.5"
                  dir="rtl"
                  aria-label="Arabic virtual keyboard"
                >
                  {ARABIC_KEYBOARD_ROWS.map((row, idx) => (
                    <div key={idx} className="flex flex-wrap justify-center gap-1">
                      {row.map((ch) => (
                        <button
                          key={ch}
                          type="button"
                          onClick={() => appendChar(ch)}
                          className="arabic-script min-w-[30px] h-9 px-2 bg-[#FFFDF9] border border-[#D4C8B8] text-base text-[#1E1A17] hover:border-[#5B1F26] hover:text-[#5B1F26]"
                        >
                          {ch}
                        </button>
                      ))}
                    </div>
                  ))}
                  <div className="flex justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => appendChar(" ")}
                      className="px-5 h-8 bg-[#FFFDF9] border border-[#D4C8B8] text-xs text-[#4B443D] hover:border-[#5B1F26]"
                    >
                      {locale === "ar" ? "مسافة" : "Space"}
                    </button>
                    <button
                      type="button"
                      onClick={backspace}
                      className="inline-flex items-center gap-1 px-4 h-8 bg-[#FFFDF9] border border-[#D4C8B8] text-xs text-[#4B443D] hover:border-[#5B1F26]"
                    >
                      <Delete className="h-3.5 w-3.5" />
                      <span>{locale === "ar" ? "حذف" : "Delete"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setName("");
                        setSpellingConfirmed(false);
                      }}
                      className="inline-flex items-center gap-1 px-3 h-8 bg-[#FFFDF9] border border-[#D4C8B8] text-xs text-[#5B1F26] hover:border-[#5B1F26]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>{locale === "ar" ? "مسح" : "Clear"}</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="mt-3 border-s-2 border-[#85663E] ps-3.5 text-xs leading-relaxed text-[#5F574F]">
                <p>{t.atelier.helperNote}</p>
                <a
                  href="#contact"
                  className="mt-1.5 inline-flex items-center gap-1.5 text-[#5B1F26] font-medium hover:underline"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>{t.atelier.askConciergeBtn}</span>
                </a>
              </div>
            </div>

            {/* Step 2: Calligraphy Script */}
            <fieldset>
              <legend className="text-xs uppercase tracking-[0.2em] text-[#85663E] font-medium mb-2.5">
                {t.atelier.scriptLabel}
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {SCRIPTS.map((s) => {
                  const active = s.id === scriptId;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setScriptId(s.id)}
                      aria-pressed={active}
                      className={`p-3 border text-start transition-all ${
                        active
                          ? "border-[#5B1F26] bg-[#5B1F26]/[0.05] ring-1 ring-[#5B1F26]"
                          : "border-[#DFD5C5] bg-[#FAF7F2] hover:border-[#B6A58F]"
                      }`}
                    >
                      <div
                        className="arabic-script text-xl text-[#5B1F26] mb-1"
                        style={{ fontFamily: s.fontFamily }}
                        dir="rtl"
                        lang="ar"
                      >
                        {name.trim() || "نور"}
                      </div>
                      <div className="text-xs font-medium text-[#1E1A17]">
                        {locale === "ar" ? s.labelAr : s.labelEn}
                      </div>
                      <div className="text-[11px] text-[#5F574F] mt-0.5 leading-snug">
                        {locale === "ar" ? s.noteAr : s.noteEn}
                      </div>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Step 3: Precious Metal Finish */}
            <fieldset>
              <legend className="text-xs uppercase tracking-[0.2em] text-[#85663E] font-medium mb-2.5">
                {t.atelier.finishLabel}
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {FINISHES.map((f) => {
                  const active = f.id === finishId;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFinishId(f.id)}
                      aria-pressed={active}
                      className={`p-3 border text-start transition-all flex items-start gap-2.5 ${
                        active
                          ? "border-[#5B1F26] bg-[#5B1F26]/[0.05] ring-1 ring-[#5B1F26]"
                          : "border-[#DFD5C5] bg-[#FAF7F2] hover:border-[#B6A58F]"
                      }`}
                    >
                      <span
                        className="mt-0.5 h-5 w-5 rounded-full shrink-0 border border-black/15 shadow-xs"
                        style={{ background: f.swatchGradient }}
                      />
                      <div>
                        <div className="text-xs font-medium text-[#1E1A17]">
                          {locale === "ar" ? f.labelAr : f.labelEn}
                        </div>
                        <div className="text-[11px] text-[#5F574F] mt-0.5">
                          {f.surchargeSar < 0 ? formatPrice(169) : formatPrice(189)}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Step 4: Chain Length */}
            <fieldset>
              <legend className="text-xs uppercase tracking-[0.2em] text-[#85663E] font-medium mb-2.5">
                {t.atelier.chainLabel}
              </legend>
              <div className="grid grid-cols-3 gap-2.5">
                {CHAINS.map((c) => {
                  const active = c.id === chainId;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setChainId(c.id)}
                      aria-pressed={active}
                      className={`py-2.5 px-3 border text-center transition-all ${
                        active
                          ? "border-[#5B1F26] bg-[#5B1F26]/[0.05] ring-1 ring-[#5B1F26] text-[#1E1A17]"
                          : "border-[#DFD5C5] bg-[#FAF7F2] text-[#4B443D] hover:border-[#B6A58F]"
                      }`}
                    >
                      <div className="text-sm font-medium">
                        {locale === "ar" ? c.labelAr : c.labelEn}
                      </div>
                      <div className="text-[11px] text-[#5F574F]">
                        {c.surchargeSar > 0
                          ? `+${formatPrice(c.surchargeSar)}`
                          : locale === "ar"
                            ? "مشمول"
                            : "Included"}
                      </div>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-[#5F574F]">
                {locale === "ar" ? activeChain.fitAr : activeChain.fitEn}
              </p>
            </fieldset>

            {/* Spelling Confirmation Checkbox */}
            <label className="flex items-start gap-3 p-3.5 border border-[#DFD5C5] bg-[#FAF7F2] cursor-pointer">
              <input
                type="checkbox"
                checked={spellingConfirmed}
                onChange={(e) => {
                  setSpellingConfirmed(e.target.checked);
                  setErrorMsg("");
                }}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center border transition-colors ${
                  spellingConfirmed
                    ? "border-[#5B1F26] bg-[#5B1F26] text-[#FAF7F2]"
                    : "border-[#A99A86] bg-[#FFFDF9]"
                }`}
              >
                {spellingConfirmed && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
              </span>
              <span className="text-xs leading-relaxed text-[#2C2621]">
                {t.atelier.confirmSpellingLabel}
              </span>
            </label>

            {/* Quantity + Reserve CTA */}
            <div className="space-y-2.5 pt-2 border-t border-[#E0D7C9]">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <div className="flex items-center justify-between border border-[#D4C8B8] bg-[#FAF7F2]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="h-12 w-12 grid place-items-center text-[#1E1A17] hover:text-[#5B1F26]"
                    aria-label={locale === "ar" ? "تقليل الكمية" : "Decrease quantity"}
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <output className="w-10 text-center text-sm font-medium text-[#1E1A17]">
                    {quantity}
                  </output>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    className="h-12 w-12 grid place-items-center text-[#1E1A17] hover:text-[#5B1F26]"
                    aria-label={locale === "ar" ? "زيادة الكمية" : "Increase quantity"}
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  data-testid="add-to-bag-btn"
                  onClick={handleAdd}
                  className="flex-1 bg-[#5B1F26] hover:bg-[#421419] text-[#FAF7F2] py-3.5 px-6 text-xs uppercase tracking-[0.22em] font-medium transition-colors flex items-center justify-between"
                >
                  <span>{t.atelier.addToBag}</span>
                  <span className="font-serif text-base tracking-normal">
                    {formatPrice(lineTotalSar)}
                  </span>
                </button>
              </div>

              <p className="text-[11px] text-[#5F574F] text-center sm:text-end">
                {locale === "ar"
                  ? `شحن سريع مؤمّن مجاني للطلبات فوق ${formatPrice(FREE_SHIPPING_THRESHOLD_SAR)}`
                  : `Complimentary insured courier on orders over ${formatPrice(FREE_SHIPPING_THRESHOLD_SAR)}`}
              </p>
            </div>

            {errorMsg && (
              <p className="text-xs text-[#9E2A2B]" role="alert">
                {errorMsg}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
