import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDownRight } from "lucide-react";
import { INSPIRATION_NAMES } from "../config/brand";
import { useStore } from "../context/StoreContext";

export const Hero: React.FC = () => {
  const { t, locale, setAtelierPresetName } = useStore();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const insetY = useTransform(scrollYProgress, [0, 1], [0, -32]);

  const quickNames = INSPIRATION_NAMES.slice(0, 3);

  const jumpWithPreset = (arabicName: string) => {
    setAtelierPresetName(arabicName);
    document.getElementById("atelier")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative min-h-[96svh] flex items-center bg-[#FAF7F2] text-[#1E1A17] pt-32 sm:pt-36 pb-20 overflow-hidden"
    >
      <div className="relative z-10 mx-auto max-w-7xl w-full px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
        {/* Editorial Typography & Instant Discovery Column */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 space-y-6"
        >
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-[#85663E] shrink-0" />
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#85663E] font-medium">
              {locale === "ar"
                ? `إصدار الأتيليه ٠١ · ${t.hero.eyebrow}`
                : `Atelier Edition N° 01 · ${t.hero.eyebrow}`}
            </p>
          </div>

          <h1
            className={`font-serif font-light text-[#1E1A17] ${
              locale === "ar"
                ? "text-5xl sm:text-7xl leading-[1.16] arabic-script"
                : "text-5xl sm:text-7xl xl:text-[5.5rem] leading-[0.97] tracking-[-0.015em]"
            }`}
          >
            <span className="block">{t.hero.headlineLine1}</span>
            <span className="block text-[#5B1F26] italic font-normal mt-1">
              {t.hero.headlineLine2}
            </span>
          </h1>

          <p className="max-w-lg text-base sm:text-lg leading-relaxed text-[#5F574F] font-light">
            {t.hero.subtitle}
          </p>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 pt-1">
            <a
              href="#atelier"
              className="group inline-flex items-center justify-center gap-3 bg-[#5B1F26] px-8 py-4 text-xs font-medium uppercase tracking-[0.2em] text-[#FAF7F2] transition-colors duration-300 hover:bg-[#421419]"
            >
              <span>{t.hero.ctaPrimary}</span>
              <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </a>

            <a
              href="#collection"
              className="inline-flex items-center justify-center px-7 py-4 border border-[#C7B9A6] bg-[#FFFDF9] text-xs uppercase tracking-[0.2em] text-[#1E1A17] transition-colors duration-300 hover:border-[#5B1F26] hover:text-[#5B1F26]"
            >
              {t.hero.ctaSecondary}
            </a>
          </div>

          {/* Instant Atelier Quick-Try Strip */}
          <div className="pt-4 border-t border-[#E0D7C9] max-w-md space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] uppercase tracking-[0.18em] text-[#85663E] me-1">
                {locale === "ar" ? "جرّب اسماً مباشرة:" : "Preview a name:"}
              </span>
              {quickNames.map((item) => (
                <button
                  key={item.ar}
                  type="button"
                  onClick={() => jumpWithPreset(item.ar)}
                  className="inline-flex items-center gap-1.5 border border-[#D8CEBE] bg-[#FFFDF9] px-3 py-1 text-xs hover:border-[#5B1F26] hover:bg-[#5B1F26]/[0.04] transition-colors"
                >
                  <span className="arabic-script text-sm text-[#5B1F26] font-medium" lang="ar" dir="rtl">
                    {item.ar}
                  </span>
                  <span className="text-[11px] text-[#5F574F]">{item.translit}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-4 pt-1">
              <span
                className="arabic-script text-xl sm:text-2xl text-[#5B1F26] whitespace-nowrap"
                lang="ar"
                dir="rtl"
              >
                {t.hero.arabicSeal}
              </span>
              <span className="h-4 w-px bg-[#D6CBB9] shrink-0" />
              <span className="text-[11px] sm:text-xs uppercase tracking-[0.16em] text-[#5F574F] whitespace-nowrap">
                {t.hero.scrollCue}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Layered Haute-Joaillerie Editorial Visual Spread */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 relative pb-6 sm:pb-12"
        >
          <div className="relative mx-auto max-w-[470px] sm:ms-auto p-2.5 bg-[#FFFDF9] border border-[#E0D7C9] shadow-[0_24px_60px_-20px_rgba(30,26,23,0.18)]">
            <div className="relative aspect-[3/4] overflow-hidden bg-[#1A1514]">
              <img
                src="/images/hero-necklace.webp"
                alt="18K Gold Arabic Calligraphy Name Necklace on dark volcanic slate"
                className="h-full w-full object-cover object-center transition-transform duration-1000 hover:scale-[1.03]"
                loading="eager"
                decoding="async"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A1514]/65 via-transparent to-transparent" />
              <div className="absolute bottom-5 end-5 flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-[#FAF7F2]">
                <span>{locale === "ar" ? "ذهب فيرميل عيار ١٨" : "18K Gold Vermeil"}</span>
                <span className="text-[#EBD9BE]/60">·</span>
                <span className="arabic-script text-base text-[#EBD9BE]" dir="rtl" lang="ar">
                  نورة
                </span>
              </div>
            </div>
          </div>

          {/* Overlapping Editorial Collarbone Inset with subtle scroll parallax */}
          <motion.div
            style={{ y: insetY }}
            className="hidden sm:block absolute bottom-0 start-2 lg:start-0 w-44 md:w-48 p-2 bg-[#FFFDF9] border border-[#E0D7C9] shadow-[0_20px_40px_-15px_rgba(30,26,23,0.22)]"
          >
            <div className="aspect-[3/4] overflow-hidden bg-[#ECE5D8]">
              <img
                src="/images/gallery-worn.webp"
                alt={
                  locale === "ar"
                    ? "عقد حروف الذهبي عند ارتدائه"
                    : "HURUFÉ Arabic name necklace worn on the collarbone"
                }
                className="h-full w-full object-cover"
                loading="eager"
                decoding="async"
              />
            </div>
            <div className="pt-2 px-1 flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-[#5F574F]">
              <span>{locale === "ar" ? "فضة ٩٢٥" : "925 Core"}</span>
              <span className="text-[#5B1F26] font-medium">18K</span>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};
