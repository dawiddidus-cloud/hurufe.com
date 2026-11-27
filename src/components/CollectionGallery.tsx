import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { BASE_PRICE_SAR, GALLERY_MEDIA } from "../config/brand";
import { useStore } from "../context/StoreContext";

export const CollectionGallery: React.FC = () => {
  const { t, locale, formatPrice } = useStore();
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [openAcc, setOpenAcc] = useState<string>("specs");

  const activeMedia = GALLERY_MEDIA[activeIndex] ?? GALLERY_MEDIA[0];

  const stepPhoto = (delta: number) => {
    setActiveIndex((prev) => (prev + delta + GALLERY_MEDIA.length) % GALLERY_MEDIA.length);
  };

  useEffect(() => {
    if (!zoomOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomOpen(false);
      if (e.key === "ArrowRight") stepPhoto(1);
      if (e.key === "ArrowLeft") stepPhoto(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomOpen]);

  const accordions = [
    {
      key: "specs",
      title: t.collection.specsTitle,
      content: (
        <dl className="grid grid-cols-1 gap-2.5 text-sm text-[#4B453D]">
          {t.collection.specs.map(([label, value]) => (
            <div
              key={label}
              className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-[#DFD5C5] pb-2 last:border-0"
            >
              <dt className="font-medium text-[#1E1A17]">{label}</dt>
              <dd className="sm:text-right text-[#5F574F]">{value}</dd>
            </div>
          ))}
        </dl>
      ),
    },
    {
      key: "delivery",
      title: t.collection.deliveryTitle,
      content: <p className="text-sm leading-relaxed text-[#4B453D]">{t.collection.deliveryBody}</p>,
    },
    {
      key: "care",
      title: t.collection.careTitle,
      content: <p className="text-sm leading-relaxed text-[#4B453D]">{t.collection.careBody}</p>,
    },
    {
      key: "bespoke",
      title: t.collection.bespokeTitle,
      content: <p className="text-sm leading-relaxed text-[#4B453D]">{t.collection.bespokeBody}</p>,
    },
  ];

  return (
    <section
      id="collection"
      className="bg-[#F1EAE0] text-[#1E1A17] py-24 sm:py-32 border-t border-[#E0D7C9]"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7 }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <p className="text-xs uppercase tracking-[0.26em] text-[#85663E] font-medium">
            {t.collection.eyebrow}
          </p>
          <h2 className="mt-3 font-serif text-4xl sm:text-5xl lg:text-6xl font-light text-[#1E1A17]">
            {t.collection.title}
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Dominant Multi-Angle Gallery */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative aspect-square overflow-hidden bg-[#FFFDF9] p-2.5 border border-[#DCD2C2] shadow-sm group">
              <div className="relative h-full w-full overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activeMedia.src}
                    src={activeMedia.src}
                    alt={locale === "ar" ? activeMedia.altAr : activeMedia.altEn}
                    initial={{ opacity: 0.45, scale: 1.015 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.45 }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.025]"
                    loading="eager"
                    decoding="async"
                  />
                </AnimatePresence>

                <span className="absolute top-4 left-4 bg-[#FFFDF9]/90 border border-[#D8CEBE] px-2.5 py-1 text-[10px] font-mono tracking-[0.18em] text-[#1E1A17] backdrop-blur-xs">
                  0{activeIndex + 1} / 0{GALLERY_MEDIA.length}
                </span>

                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  className="absolute bottom-4 right-4 inline-flex items-center gap-2 bg-[#FFFDF9]/92 px-3.5 py-2 text-xs uppercase tracking-[0.15em] text-[#1E1A17] border border-[#D8CEBE] backdrop-blur-sm hover:bg-[#5B1F26] hover:text-[#FAF7F2] hover:border-[#5B1F26] transition-colors"
                  aria-label="Inspect full size photograph"
                >
                  <Expand className="h-3.5 w-3.5" />
                  <span>{locale === "ar" ? activeMedia.captionAr : activeMedia.captionEn}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-3">
              {GALLERY_MEDIA.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-current={idx === activeIndex}
                  aria-label={locale === "ar" ? item.captionAr : item.captionEn}
                  className={`relative aspect-square overflow-hidden bg-[#FFFDF9] p-1 border transition-all ${
                    idx === activeIndex
                      ? "border-[#5B1F26] ring-1 ring-[#5B1F26] opacity-100"
                      : "border-[#DCD2C2] opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src={item.src}
                    alt=""
                    className="h-full w-full object-cover"
                    loading="eager"
                    decoding="async"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Serene Editorial Details Column */}
          <div className="lg:col-span-5 space-y-7 pt-2">
            <div className="space-y-2 border-b border-[#DCD2C2] pb-6">
              <p className="text-xs uppercase tracking-[0.2em] text-[#85663E]">
                {t.collection.startingFrom}
              </p>
              <p className="font-serif text-4xl sm:text-5xl text-[#1E1A17]">
                {formatPrice(BASE_PRICE_SAR)}
              </p>
              <div className="pt-2 flex items-center gap-2 text-xs text-[#5F574F]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#85663E]" />
                <span>{t.collection.madeToOrder}</span>
              </div>
            </div>

            <p className="text-base leading-relaxed text-[#423C35]">{t.collection.lead}</p>

            <a
              href="#atelier"
              className="block w-full bg-[#5B1F26] text-[#FAF7F2] text-center py-4 px-8 text-xs uppercase tracking-[0.22em] font-medium transition-colors duration-300 hover:bg-[#421419]"
            >
              {t.collection.ctaConfigure}
            </a>

            {/* Accordions */}
            <div className="divide-y divide-[#DCD2C2] border-t border-b border-[#DCD2C2]">
              {accordions.map((acc) => {
                const isOpen = openAcc === acc.key;
                return (
                  <div key={acc.key} className="py-4">
                    <button
                      type="button"
                      onClick={() => setOpenAcc(isOpen ? "" : acc.key)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between text-left font-serif text-xl text-[#1E1A17] hover:text-[#5B1F26] transition-colors"
                    >
                      <span>{acc.title}</span>
                      <ChevronDown
                        className={`h-4 w-4 text-[#5B1F26] transition-transform duration-300 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && <div className="pt-3 pb-1">{acc.content}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1E1A17]/84 backdrop-blur-md flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged jewelry photograph"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            className="absolute top-6 right-6 grid h-11 w-11 place-items-center bg-[#FAF7F2] border border-[#D8CEBE] text-[#1E1A17] hover:border-[#5B1F26]"
            aria-label="Close zoom"
          >
            <X className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              stepPhoto(-1);
            }}
            className="hidden sm:grid absolute left-6 top-1/2 -translate-y-1/2 h-11 w-11 place-items-center bg-[#FAF7F2] border border-[#D8CEBE] text-[#1E1A17] hover:border-[#5B1F26]"
            aria-label="Previous photo"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div
            className="p-2.5 bg-[#FFFDF9] border border-[#E0D7C9] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activeMedia.src}
              alt={locale === "ar" ? activeMedia.altAr : activeMedia.altEn}
              className="max-h-[82vh] max-w-[88vw] object-contain"
            />
            <div className="pt-2.5 px-2 flex items-center justify-between text-xs text-[#5F574F]">
              <span>{locale === "ar" ? activeMedia.captionAr : activeMedia.captionEn}</span>
              <span className="font-mono">
                0{activeIndex + 1} / 0{GALLERY_MEDIA.length}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              stepPhoto(1);
            }}
            className="hidden sm:grid absolute right-6 top-1/2 -translate-y-1/2 h-11 w-11 place-items-center bg-[#FAF7F2] border border-[#D8CEBE] text-[#1E1A17] hover:border-[#5B1F26]"
            aria-label="Next photo"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </section>
  );
};
