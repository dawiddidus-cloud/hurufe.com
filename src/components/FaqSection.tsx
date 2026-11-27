import React, { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { useStore } from "../context/StoreContext";

type FaqTopic = "all" | "spelling" | "materials" | "shipping";

export const FaqSection: React.FC = () => {
  const { t, locale } = useStore();
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<FaqTopic>("all");
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const topics: { id: FaqTopic; labelEn: string; labelAr: string }[] = [
    { id: "all", labelEn: "All", labelAr: "الكل" },
    { id: "spelling", labelEn: "Arabic Spelling", labelAr: "الإملاء العربي" },
    { id: "materials", labelEn: "Materials & Care", labelAr: "الخامات والعناية" },
    { id: "shipping", labelEn: "Shipping & Returns", labelAr: "الشحن والإرجاع" },
  ];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return t.faq.items.filter((item, idx) => {
      if (topic === "spelling" && idx !== 0) return false;
      if (topic === "materials" && idx !== 1 && idx !== 4) return false;
      if (topic === "shipping" && idx !== 2 && idx !== 3 && idx !== 5) return false;
      if (!q) return true;
      return item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q);
    });
  }, [query, topic, t.faq.items]);

  return (
    <section
      id="faq"
      className="bg-[#F1EAE0] text-[#1E1A17] py-20 sm:py-28 border-t border-[#E0D7C9]"
    >
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <div className="text-center mb-10">
          <p className="text-xs uppercase tracking-[0.24em] text-[#85663E] font-medium">
            {t.faq.eyebrow}
          </p>
          <h2 className="mt-3 font-serif text-4xl sm:text-5xl font-light text-[#1E1A17]">
            {t.faq.title}
          </h2>
        </div>

        {/* Topic Filter Pills */}
        <div className="flex flex-wrap justify-center gap-2 mb-6" role="group" aria-label="FAQ topics">
          {topics.map((tp) => {
            const active = tp.id === topic;
            return (
              <button
                key={tp.id}
                type="button"
                onClick={() => {
                  setTopic(tp.id);
                  setOpenIdx(0);
                }}
                aria-pressed={active}
                className={`px-4 py-1.5 text-xs border transition-colors ${
                  active
                    ? "border-[#5B1F26] bg-[#5B1F26] text-[#FAF7F2]"
                    : "border-[#D4C8B8] bg-[#FFFDF9] text-[#423C35] hover:border-[#5B1F26]"
                }`}
              >
                {locale === "ar" ? tp.labelAr : tp.labelEn}
              </button>
            );
          })}
        </div>

        <div className="relative mb-8">
          <Search className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-4 h-4 w-4 text-[#85663E]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.faq.searchPlaceholder}
            aria-label={t.faq.searchPlaceholder}
            className="w-full bg-[#FFFDF9] border border-[#D4C8B8] ps-11 pe-4 py-3.5 text-sm text-[#1E1A17] placeholder:text-[#6E655A] focus:border-[#5B1F26] focus:outline-none"
          />
        </div>

        <div className="divide-y divide-[#D8CEBE] border-t border-b border-[#D8CEBE]">
          {filtered.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q} className="py-5">
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 text-start font-serif text-xl sm:text-2xl text-[#1E1A17] hover:text-[#5B1F26] transition-colors"
                >
                  <span>{item.q}</span>
                  <Plus
                    className={`h-5 w-5 shrink-0 text-[#5B1F26] transition-transform duration-300 ${
                      isOpen ? "rotate-45" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#4E473E] max-w-3xl">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
          {filtered.length === 0 && (
            <p className="py-8 text-center text-sm text-[#5F574F]">
              {locale === "ar"
                ? "لم يتم العثور على أسئلة مطابقة. يمكنك التواصل مع مستشار الدار أدناه."
                : "No matching questions found. Please reach out to our Concierge below."}
            </p>
          )}
        </div>
      </div>
    </section>
  );
};
