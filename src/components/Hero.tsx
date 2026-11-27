import React from "react";
import { motion } from "framer-motion";
import { ArrowDownRight } from "lucide-react";
import { useStore } from "../context/StoreContext";

export const Hero: React.FC = () => {
  const { t, locale } = useStore();

  return (
    <section
      id="top"
      className="relative min-h-[94svh] flex items-center bg-[#FAF7F2] text-[#1E1A17] pt-32 pb-20 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl w-full px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
        {/* Editorial Typography Column */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5 space-y-8"
        >
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-[#85663E] shrink-0" />
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#85663E] font-medium">
              {locale === "ar" ? "أتيليه حُروف · الرياض" : "Atelier N° 01 — Riyadh"}
            </p>
          </div>

          <h1
            className={`font-serif font-light text-[#1E1A17] ${
              locale === "ar"
                ? "text-5xl sm:text-7xl leading-[1.15] arabic-script"
                : "text-5xl sm:text-7xl xl:text-[5.75rem] leading-[0.95] tracking-[-0.02em]"
            }`}
          >
            <span className="block">{t.hero.headlineLine1}</span>
            <span className="block text-[#5B1F26] italic font-normal mt-1.5">
              {t.hero.headlineLine2}
            </span>
          </h1>

          <p className="max-w-md text-base sm:text-lg leading-relaxed text-[#5F574F] font-light">
            {t.hero.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-7 pt-1">
            <a
              href="#atelier"
              className="group inline-flex items-center gap-3 bg-[#5B1F26] px-8 py-4 text-xs font-medium uppercase tracking-[0.22em] text-[#FAF7F2] transition-colors duration-300 hover:bg-[#421419]"
            >
              <span>{t.hero.ctaPrimary}</span>
              <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </a>

            <a
              href="#collection"
              className="text-xs uppercase tracking-[0.2em] text-[#1E1A17] border-b border-[#C7B9A6] pb-1.5 transition-colors hover:border-[#5B1F26] hover:text-[#5B1F26]"
            >
              {t.hero.ctaSecondary}
            </a>
          </div>

          <div className="pt-6 flex items-center gap-4 border-t border-[#E0D7C9] max-w-sm">
            <span
              className="arabic-script text-2xl text-[#5B1F26] whitespace-nowrap"
              lang="ar"
              dir="rtl"
            >
              {t.hero.arabicSeal}
            </span>
            <span className="h-4 w-px bg-[#D6CBB9] shrink-0" />
            <span className="text-[11px] uppercase tracking-[0.18em] text-[#5F574F]">
              {t.hero.scrollCue}
            </span>
          </div>
        </motion.div>

        {/* Monumental Gallery-Framed Campaign Portrait */}
        <motion.div
          initial={{ opacity: 0, scale: 0.985 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7"
        >
          <figure className="mx-auto max-w-[540px] lg:ms-auto bg-[#FFFDF9] p-3 border border-[#E3DACB] shadow-[0_28px_70px_-24px_rgba(30,26,23,0.18)]">
            <div className="aspect-[3/4] overflow-hidden bg-[#1A1514]">
              <img
                src="/images/hero-necklace.webp"
                alt="18K Gold Arabic Calligraphy Name Necklace on dark volcanic slate"
                className="h-full w-full object-cover object-center transition-transform duration-1000 hover:scale-[1.025]"
                loading="eager"
                decoding="async"
              />
            </div>
            <figcaption className="pt-3 px-1 pb-0.5 flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-[#5F574F]">
              <span>
                {locale === "ar"
                  ? "ذهب فيرميل عيار ١٨ · فضة ٩٢٥"
                  : "18K Gold Vermeil · 925 Sterling Silver"}
              </span>
              <span className="arabic-script text-base text-[#5B1F26]" dir="rtl" lang="ar">
                نورة
              </span>
            </figcaption>
          </figure>
        </motion.div>
      </div>
    </section>
  );
};
