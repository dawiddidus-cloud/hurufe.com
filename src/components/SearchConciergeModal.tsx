import React, { useEffect, useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import { INSPIRATION_NAMES } from "../config/brand";
import { useStore } from "../context/StoreContext";

export const SearchConciergeModal: React.FC = () => {
  const { searchOpen, setSearchOpen, setAtelierPresetName, t } = useStore();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen, setSearchOpen]);

  if (!searchOpen) return null;

  const q = query.trim().toLowerCase();
  const matchedNames = INSPIRATION_NAMES.filter(
    (n) =>
      !q ||
      n.translit.toLowerCase().includes(q) ||
      n.meaningEn.toLowerCase().includes(q) ||
      n.ar.includes(query.trim())
  );

  const matchedFaq = t.faq.items.filter(
    (item) => !q || item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q)
  );

  const jumpToAtelier = (arabicName: string) => {
    setAtelierPresetName(arabicName);
    setSearchOpen(false);
    document.getElementById("atelier")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1E1A17]/45 backdrop-blur-md flex items-start justify-center pt-16 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Search HURUFÉ"
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="w-full max-w-2xl bg-[#FAF7F2] border border-[#D8CEBE] p-6 sm:p-8 text-[#1E1A17] shadow-2xl space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E0D7C9] pb-4">
          <div className="flex items-center gap-3 flex-1">
            <Search className="h-4 w-4 text-[#85663E]" />
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Arabic inspirations, 18K vermeil, shipping, FAQ..."
              className="w-full bg-transparent text-sm text-[#1E1A17] placeholder:text-[#786F65] focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="text-[#5F574F] hover:text-[#1E1A17]"
            aria-label="Close search"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4">
          {matchedNames.length === 0 && matchedFaq.length === 0 ? (
            <div className="py-8 text-center space-y-2 border border-[#E0D7C9] bg-[#FFFDF9] p-6">
              <p className="text-sm text-[#1E1A17]">No matching inspirations or guidance found.</p>
              <p className="text-xs text-[#5F574F]">
                Try searching for a name like Noor or Layla, or topics such as vermeil, shipping, or spelling.
              </p>
            </div>
          ) : (
            <>
              {matchedNames.length > 0 && (
                <div>
                  <h3 className="text-xs uppercase tracking-[0.2em] text-[#85663E] mb-2.5 font-sans">
                    Quick Preview in Atelier
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {matchedNames.map((n) => (
                      <button
                        key={n.ar}
                        type="button"
                        onClick={() => jumpToAtelier(n.ar)}
                        className="flex items-center justify-between border border-[#DFD5C5] bg-[#FFFDF9] px-3 py-2 text-start hover:border-[#5B1F26]"
                      >
                        <div>
                          <div className="arabic-script text-lg text-[#5B1F26]" dir="rtl" lang="ar">
                            {n.ar}
                          </div>
                          <div className="text-[11px] text-[#5F574F]">
                            {n.translit} · {n.meaningEn}
                          </div>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 text-[#5B1F26]" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {matchedFaq.length > 0 && (
                <div>
                  <h3 className="text-xs uppercase tracking-[0.2em] text-[#85663E] mb-2 font-sans">
                    Guidance & FAQ
                  </h3>
                  <ul className="space-y-2 max-h-48 overflow-y-auto">
                    {matchedFaq.slice(0, 3).map((item) => (
                      <li key={item.q}>
                        <a
                          href="#faq"
                          onClick={() => setSearchOpen(false)}
                          className="block border border-[#DFD5C5] bg-[#FFFDF9] p-3 hover:border-[#5B1F26]"
                        >
                          <div className="text-sm font-medium text-[#1E1A17]">{item.q}</div>
                          <div className="text-xs text-[#5F574F] line-clamp-2 mt-1">{item.a}</div>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
