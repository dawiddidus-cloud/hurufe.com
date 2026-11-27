import React, { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { useStore } from "../context/StoreContext";

export const FaqSection: React.FC = () => {
  const { t, locale } = useStore();
  const [query, setQuery] = useState("");
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return t.faq.items;
    return t.faq.items.filter(
      (item) => item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q)
    );
  }, [query, t.faq.items]);

  return (
    <section
      id="faq"
      className="bg-[#F1EAE0] text-[#1E1A17] py-24 sm:py-32 border-t border-[#E0D7C9]"
    >
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <div className="text-center mb-12">
          <p className="text-xs uppercase tracking-[0.26em] text-[#85663E] font-medium">
            {t.faq.eyebrow}
          </p>
          <h2 className="mt-3 font-serif text-4xl sm:text-5xl font-light text-[#1E1A17]">
            {t.faq.title}
          </h2>
        </div>

        {/* Minimal hairline search */}
        <div className="relative mb-10 border-b border-[#C7B9A6] focus-within:border-[#5B1F26] transition-colors">
          <Search className="pointer-events-none absolute top-1/2 -translate-y-1/2 left-1 h-4 w-4 text-[#85663E]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.faq.searchPlaceholder}
            aria-label={t.faq.searchPlaceholder}
            className="w-full bg-transparent pl-8 pr-3 py-3 text-sm text-[#1E1A17] placeholder:text-[#786F65] focus:outline-none"
          />
        </div>

        <div className="divide-y divide-[#D8CEBE] border-t border-b border-[#D8CEBE]">
          {filtered.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q} className="py-6">
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 text-left font-serif text-xl sm:text-2xl text-[#1E1A17] hover:text-[#5B1F26] transition-colors"
                >
                  <span>{item.q}</span>
                  <Plus
                    className={`h-5 w-5 shrink-0 text-[#5B1F26] transition-transform duration-300 ${
                      isOpen ? "rotate-45" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-3.5 text-sm sm:text-base leading-relaxed text-[#4E473E] max-w-3xl">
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
