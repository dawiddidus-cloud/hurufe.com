import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Menu, Search, ShoppingBag, X } from "lucide-react";
import { CURRENCIES } from "../config/brand";
import { useStore } from "../context/StoreContext";

export const Header: React.FC = () => {
  const {
    locale,
    setLocale,
    t,
    currency,
    setCurrency,
    bagCount,
    setBagOpen,
    setSearchOpen,
  } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [currencyMenuOpen, setCurrencyMenuOpen] = useState(false);
  const currencyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!currencyMenuOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (currencyRef.current && !currencyRef.current.contains(e.target as Node)) {
        setCurrencyMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCurrencyMenuOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [currencyMenuOpen]);

  const navItems = [
    { href: "#collection", label: t.nav.collection },
    { href: "#atelier", label: t.nav.atelier },
    { href: "#story", label: t.nav.story },
    { href: "#faq", label: t.nav.faq },
    { href: "#contact", label: t.nav.concierge },
  ];

  const currencyList = Object.values(CURRENCIES);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        scrolled
          ? "bg-[rgba(250,247,242,0.97)] backdrop-blur-md border-b border-[#E3DACB] py-3.5 shadow-[0_4px_24px_-18px_rgba(30,26,23,0.14)]"
          : "bg-[rgba(250,247,242,0.9)] backdrop-blur-xs py-5"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-4 px-4 sm:px-8">
        {/* Brand Mark */}
        <a
          href="#top"
          className="group flex flex-col items-start focus-visible:outline-none shrink-0"
          aria-label="HURUFÉ home"
        >
          <span className="font-serif text-xl sm:text-2xl tracking-[0.22em] sm:tracking-[0.3em] text-[#1E1A17] transition-colors group-hover:text-[#5B1F26]">
            HURUFÉ
          </span>
          <span
            className="arabic-script text-xs sm:text-sm text-[#5B1F26] leading-none mt-0.5 self-center"
            lang="ar"
            dir="rtl"
          >
            حُروف
          </span>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-10" aria-label="Primary">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 text-xs uppercase tracking-[0.2em] text-[#1E1A17] transition-colors hover:text-[#5B1F26] after:absolute after:bottom-0 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-[#5B1F26] after:transition-transform after:duration-300 hover:after:scale-x-100"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Quiet Utility Controls */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* Segmented Language Toggle (EN | العربية) */}
          <div
            role="group"
            aria-label="Language selector"
            className="inline-flex items-center border border-[#DFD5C5] bg-[#FFFDF9] p-0.5 rounded-xs"
          >
            <button
              type="button"
              onClick={() => setLocale("en")}
              aria-pressed={locale === "en"}
              className={`px-2 py-1 text-[10px] sm:text-[11px] font-medium tracking-[0.1em] transition-colors rounded-[1px] ${
                locale === "en"
                  ? "bg-[#5B1F26] text-[#FAF7F2]"
                  : "text-[#5F574F] hover:text-[#1E1A17]"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLocale("ar")}
              aria-pressed={locale === "ar"}
              className={`arabic-script px-2 py-1 text-[10px] sm:text-[11px] font-medium leading-none transition-colors rounded-[1px] ${
                locale === "ar"
                  ? "bg-[#5B1F26] text-[#FAF7F2]"
                  : "text-[#5F574F] hover:text-[#1E1A17]"
              }`}
              lang="ar"
            >
              العربية
            </button>
          </div>

          {/* Custom Currency Dropdown */}
          <div ref={currencyRef} className="relative hidden sm:block">
            <button
              type="button"
              data-testid="currency-trigger"
              onClick={() => setCurrencyMenuOpen((v) => !v)}
              aria-haspopup="listbox"
              aria-expanded={currencyMenuOpen}
              aria-label="Select currency"
              className="inline-flex items-center gap-1.5 border border-[#DFD5C5] bg-[#FFFDF9] px-2.5 py-1.5 text-[11px] font-medium tracking-[0.14em] text-[#1E1A17] hover:border-[#5B1F26] transition-colors rounded-xs whitespace-nowrap"
            >
              <span>{currency}</span>
              <ChevronDown
                className={`h-3 w-3 text-[#85663E] transition-transform duration-200 ${
                  currencyMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {currencyMenuOpen && (
              <div
                role="listbox"
                aria-label="Currency options"
                className="absolute right-0 mt-1.5 w-52 bg-[#FFFDF9] border border-[#DFD5C5] shadow-[0_18px_40px_-14px_rgba(30,26,23,0.18)] py-1 z-50"
              >
                {currencyList.map((c) => {
                  const active = c.code === currency;
                  return (
                    <button
                      key={c.code}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => {
                        setCurrency(c.code);
                        setCurrencyMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-2 text-left text-xs transition-colors ${
                        active
                          ? "bg-[#5B1F26]/[0.06] text-[#5B1F26] font-medium"
                          : "text-[#1E1A17] hover:bg-[#FAF7F2]"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span className="font-mono tracking-wider text-[11px]">{c.code}</span>
                        <span className="text-[#5F574F] text-[11px]">
                          {locale === "ar" ? c.nameAr : c.nameEn}
                        </span>
                      </span>
                      {active && <Check className="h-3.5 w-3.5 text-[#5B1F26]" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="grid h-9 w-9 sm:h-10 sm:w-10 place-items-center text-[#1E1A17] hover:text-[#5B1F26] transition-colors"
            aria-label={t.nav.searchLabel}
          >
            <Search className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px] stroke-[1.5]" />
          </button>

          <button
            type="button"
            onClick={() => setBagOpen(true)}
            className="relative grid h-9 w-9 sm:h-10 sm:w-10 place-items-center text-[#1E1A17] hover:text-[#5B1F26] transition-colors"
            aria-label={t.nav.bagLabel}
          >
            <ShoppingBag className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px] stroke-[1.5]" />
            <span
              data-testid="bag-count"
              className="absolute top-0.5 right-0 min-w-[17px] h-[17px] px-1 rounded-full bg-[#5B1F26] text-[#FAF7F2] text-[10px] font-medium grid place-items-center"
            >
              {bagCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenu((v) => !v)}
            className="lg:hidden grid h-9 w-9 place-items-center text-[#1E1A17]"
            aria-label={mobileMenu ? (locale === "ar" ? "إغلاق القائمة" : "Close Menu") : t.nav.menuLabel}
            aria-expanded={mobileMenu}
          >
            {mobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Fullscreen Portal Mobile Menu */}
      {mobileMenu &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile menu"
            className="lg:hidden fixed inset-0 z-50 bg-[#FAF7F2] text-[#1E1A17] px-6 py-6 flex flex-col justify-between overflow-y-auto"
          >
            <div>
              <div className="flex items-center justify-between border-b border-[#E0D7C9] pb-4 mb-6">
                <span className="font-serif text-2xl tracking-[0.3em]">HURUFÉ</span>
                <button
                  type="button"
                  onClick={() => setMobileMenu(false)}
                  className="grid h-10 w-10 place-items-center border border-[#D6CBB9] bg-[#FFFDF9] text-[#1E1A17]"
                  aria-label={locale === "ar" ? "إغلاق القائمة" : "Close Menu"}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="flex flex-col gap-5" aria-label="Mobile navigation">
                {navItems.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenu(false)}
                    className="font-serif text-3xl text-[#1E1A17] hover:text-[#5B1F26] border-b border-[#E0D7C9] pb-3"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
            </div>

            <div className="space-y-4 border-t border-[#E0D7C9] pt-6">
              <div className="text-xs uppercase tracking-[0.2em] text-[#5F574F]">
                {locale === "ar" ? "العملة" : "Currency"}
              </div>
              <div className="grid grid-cols-5 gap-2">
                {currencyList.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => setCurrency(c.code)}
                    className={`py-2 text-xs font-medium border transition-colors ${
                      currency === c.code
                        ? "border-[#5B1F26] bg-[#5B1F26] text-[#FAF7F2]"
                        : "border-[#D6CBB9] bg-[#FFFDF9] text-[#1E1A17]"
                    }`}
                  >
                    {c.code}
                  </button>
                ))}
              </div>
            </div>
          </div>,
          document.body
        )}
    </header>
  );
};
