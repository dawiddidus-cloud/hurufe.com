import React from "react";
import { motion } from "framer-motion";
import { useStore } from "../context/StoreContext";

export const ClientVoices: React.FC = () => {
  const { t } = useStore();

  return (
    <section className="bg-[#FAF7F2] text-[#1E1A17] py-20 sm:py-24 border-t border-[#E0D7C9]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs uppercase tracking-[0.24em] text-[#85663E] font-medium">
            {t.standards.eyebrow}
          </p>
          <h2 className="mt-3 font-serif text-3xl sm:text-5xl font-light text-[#1E1A17]">
            {t.standards.title}
          </h2>
        </div>

        {/* Monolithic architectural 3-column specification grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 border border-[#DCD2C2] bg-[#FFFDF9] divide-y md:divide-y-0 md:divide-x divide-[#DCD2C2]">
          {t.standards.cards.map((card, idx) => (
            <motion.article
              key={card.title}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.55, delay: idx * 0.08 }}
              className="p-8 sm:p-10 flex flex-col justify-between"
            >
              <div>
                <div className="font-serif text-4xl sm:text-5xl text-[#5B1F26] mb-4">
                  {card.metric.includes("μm") ? (
                    <>
                      <span>{card.metric.replace("μm", "").trim()}</span>
                      <span className="font-sans text-xl sm:text-2xl font-light ms-1.5 text-[#85663E]">
                        μm
                      </span>
                    </>
                  ) : (
                    card.metric
                  )}
                </div>
                <h3 className="font-serif text-2xl text-[#1E1A17] mb-2.5">{card.title}</h3>
                <p className="text-sm leading-relaxed text-[#5F574F]">{card.body}</p>
              </div>
            </motion.article>
          ))}
        </div>

        <p className="mt-10 text-center font-serif italic text-lg text-[#5F574F]">
          {t.standards.reviewPrompt}
        </p>
      </div>
    </section>
  );
};
