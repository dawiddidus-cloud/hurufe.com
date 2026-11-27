import React from "react";
import { motion } from "framer-motion";
import { useStore } from "../context/StoreContext";

export const EditorialStory: React.FC = () => {
  const { t, locale } = useStore();

  return (
    <section
      id="story"
      className="bg-[#F1EAE0] text-[#1E1A17] py-20 sm:py-28 border-t border-[#E0D7C9]"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Copy & Craft Process */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-6 space-y-6"
          >
            <p className="text-xs uppercase tracking-[0.24em] text-[#85663E] font-medium">
              {t.story.eyebrow}
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-light text-[#1E1A17] leading-[1.08]">
              {t.story.title}
            </h2>
            <div className="h-px w-16 bg-[#5B1F26]" />

            <div className="space-y-4 text-base leading-relaxed text-[#423C35]">
              {t.story.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            {/* 3-Step Craftsmanship Discipline */}
            <div className="pt-4 space-y-4 border-t border-[#D8CEBE]">
              {t.story.processSteps.map((st) => (
                <div key={st.step} className="flex gap-4">
                  <span className="font-serif text-2xl text-[#5B1F26] shrink-0">{st.step}</span>
                  <div>
                    <h3 className="font-serif text-xl text-[#1E1A17]">{st.title}</h3>
                    <p className="text-sm text-[#5F574F] leading-relaxed mt-0.5">{st.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Dual Editorial Museum Plates */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6 items-start">
            <figure className="p-2 bg-[#FFFDF9] border border-[#DCD2C2] shadow-sm">
              <div className="aspect-[3/4] overflow-hidden bg-[#E5DCCD]">
                <img
                  src="/images/editorial-craft.webp"
                  alt={
                    locale === "ar"
                      ? "مخطوطة خط عربي بقلم القصب وسلك ذهب عيار ١٨ في مشغل حروف"
                      : "Traditional calligraphy reed pen, Arabic ink study, and 18K gold wire in the HURUFÉ atelier"
                  }
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <figcaption className="pt-2.5 px-1 pb-1 text-[11px] uppercase tracking-[0.16em] text-[#5F574F] flex items-center justify-between">
                <span>{locale === "ar" ? "لوحة ١" : "Plate I"}</span>
                <span className="text-[#85663E]">
                  {locale === "ar" ? "دراسة القلم والحبر" : "Qalam & Ink Study"}
                </span>
              </figcaption>
            </figure>

            <figure className="sm:mt-14 p-2 bg-[#FFFDF9] border border-[#DCD2C2] shadow-sm">
              <div className="aspect-square overflow-hidden bg-[#E5DCCD]">
                <img
                  src="/images/gallery-box.webp"
                  alt={
                    locale === "ar"
                      ? "علبة تقديم مجوهرات حروف الفحمية"
                      : "HURUFÉ charcoal suede jewelry presentation box on travertine stone"
                  }
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <figcaption className="pt-2.5 px-1 pb-1 text-[11px] uppercase tracking-[0.16em] text-[#5F574F] flex items-center justify-between">
                <span>{locale === "ar" ? "لوحة ٢" : "Plate II"}</span>
                <span className="text-[#85663E]">
                  {locale === "ar" ? "علبة الشامواه" : "Suede Presentation"}
                </span>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
};
