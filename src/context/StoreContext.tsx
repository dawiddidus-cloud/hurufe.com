import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  BASE_PRICE_SAR,
  CHAINS,
  CURRENCIES,
  FINISHES,
  FREE_SHIPPING_THRESHOLD_SAR,
  PRODUCT_SKU,
  STANDARD_SHIPPING_SAR,
  type ChainId,
  type CurrencyCode,
  type FinishId,
  type Locale,
  type ScriptId,
} from "../config/brand";
import { COPY } from "../i18n/translations";
import { fetchPublicConfig, recordConsentLog, type PublicServerConfig } from "../lib/api";
import type { LegalDocKey } from "../legal/legalDocuments";

export interface CartItem {
  key: string;
  productId: string;
  arabicName: string;
  script: ScriptId;
  finish: FinishId;
  chain: ChainId;
  quantity: number;
  unitPriceSar: number;
  spellingConfirmed: true;
}

export interface CookieConsentState {
  consentId: string;
  decided: boolean;
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  policyVersion: string;
}

interface StoreContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (typeof COPY)["en"] | (typeof COPY)["ar"];
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  formatPrice: (sarAmount: number) => string;
  cart: CartItem[];
  addToBag: (item: Omit<CartItem, "key" | "productId" | "unitPriceSar">) => void;
  updateQty: (key: string, delta: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  subtotalSar: number;
  shippingSar: number;
  totalSar: number;
  bagCount: number;
  bagOpen: boolean;
  setBagOpen: (v: boolean) => void;
  checkoutOpen: boolean;
  setCheckoutOpen: (v: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (v: boolean) => void;
  activeLegalDoc: LegalDocKey | null;
  setActiveLegalDoc: (k: LegalDocKey | null) => void;
  atelierPresetName: string;
  setAtelierPresetName: (name: string) => void;
  atelierPresetFinish: FinishId | null;
  setAtelierPresetFinish: (finish: FinishId | null) => void;
  toastMsg: string | null;
  showToast: (msg: string) => void;
  serverConfig: PublicServerConfig | null;
  consent: CookieConsentState;
  cookieModalOpen: boolean;
  setCookieModalOpen: (v: boolean) => void;
  saveConsent: (analytics: boolean, marketing: boolean) => void;
}

const CART_KEY = "hurufe_bag_v2";
const CONSENT_KEY = "hurufe_consent_v1";
const LOCALE_KEY = "hurufe_locale_v1";

const StoreContext = createContext<StoreContextValue | null>(null);

export function computeUnitPriceSar(finishId: FinishId, chainId: ChainId): number {
  const f = FINISHES.find((x) => x.id === finishId);
  const c = CHAINS.find((x) => x.id === chainId);
  return BASE_PRICE_SAR + (f?.surchargeSar ?? 0) + (c?.surchargeSar ?? 0);
}

function defaultConsent(): CookieConsentState {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CookieConsentState;
      if (parsed && typeof parsed.consentId === "string" && parsed.decided) {
        return { ...parsed, necessary: true };
      }
    }
  } catch {
    // ignore storage errors
  }
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `c-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return {
    consentId: id,
    decided: false,
    necessary: true,
    analytics: false,
    marketing: false,
    policyVersion: "2026-11-27",
  };
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<Locale>(() => {
    try {
      const saved = localStorage.getItem(LOCALE_KEY);
      return saved === "ar" ? "ar" : "en";
    } catch {
      return "en";
    }
  });
  const [currency, setCurrency] = useState<CurrencyCode>("SAR");
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.map((item) => {
            const finish: FinishId =
              item.finish === "sterling_925" ? "sterling_925" : "gold_18k_vermeil";
            const chain: ChainId =
              item.chain === "40cm" || item.chain === "50cm" ? item.chain : "45cm";
            return {
              ...item,
              script: "naskh" as const,
              finish,
              chain,
              unitPriceSar: computeUnitPriceSar(finish, chain),
              key: `${item.arabicName}__naskh__${finish}__${chain}`,
            };
          });
        }
      }
    } catch {
      // ignore
    }
    return [];
  });
  const [bagOpen, setBagOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeLegalDoc, setActiveLegalDoc] = useState<LegalDocKey | null>(null);
  const [atelierPresetName, setAtelierPresetName] = useState("نور");
  const [atelierPresetFinish, setAtelierPresetFinish] = useState<FinishId | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [serverConfig, setServerConfig] = useState<PublicServerConfig | null>(null);
  const [consent, setConsent] = useState<CookieConsentState>(defaultConsent);
  const [cookieModalOpen, setCookieModalOpen] = useState(false);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    try {
      localStorage.setItem(LOCALE_KEY, next);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    document.documentElement.lang = locale;
    // Keep page layout direction strictly LTR; Arabic script ligatures are isolated locally via dir="rtl"
    document.documentElement.dir = "ltr";
  }, [locale]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    fetchPublicConfig()
      .then(setServerConfig)
      .catch(() => {
        // fallback defaults if offline
      });
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const formatPrice = (sarAmount: number) => {
    const cfg = CURRENCIES[currency];
    const converted = sarAmount * cfg.rateFromSar;
    const formatted = new Intl.NumberFormat(locale === "ar" ? "ar-SA" : "en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(converted);
    return currency === "SAR" || currency === "AED"
      ? `${formatted} ${cfg.symbol}`
      : `${cfg.symbol}${formatted}`;
  };

  const addToBag = (input: Omit<CartItem, "key" | "productId" | "unitPriceSar">) => {
    const unitPriceSar = computeUnitPriceSar(input.finish, input.chain);
    const key = `${input.arabicName}__${input.script}__${input.finish}__${input.chain}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: Math.min(10, i.quantity + input.quantity) } : i
        );
      }
      return [
        ...prev,
        {
          ...input,
          key,
          productId: PRODUCT_SKU,
          unitPriceSar,
        },
      ];
    });
  };

  const updateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev.map((i) =>
        i.key === key ? { ...i, quantity: Math.min(10, Math.max(1, i.quantity + delta)) } : i
      )
    );
  };

  const removeItem = (key: string) => {
    setCart((prev) => prev.filter((i) => i.key !== key));
  };

  const clearCart = () => setCart([]);

  const subtotalSar = useMemo(
    () => cart.reduce((sum, i) => sum + i.unitPriceSar * i.quantity, 0),
    [cart]
  );

  const shippingSar = useMemo(() => {
    if (cart.length === 0) return 0;
    return subtotalSar >= FREE_SHIPPING_THRESHOLD_SAR ? 0 : STANDARD_SHIPPING_SAR;
  }, [cart.length, subtotalSar]);

  const totalSar = subtotalSar + shippingSar;
  const bagCount = useMemo(() => cart.reduce((sum, i) => sum + i.quantity, 0), [cart]);

  const saveConsent = (analytics: boolean, marketing: boolean) => {
    const next: CookieConsentState = {
      ...consent,
      decided: true,
      necessary: true,
      analytics,
      marketing,
    };
    setConsent(next);
    setCookieModalOpen(false);
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    recordConsentLog({
      consentId: next.consentId,
      necessary: true,
      analytics,
      marketing,
      policyVersion: next.policyVersion,
    }).catch(() => {
      // best effort audit log
    });
  };

  const t = COPY[locale];

  return (
    <StoreContext.Provider
      value={{
        locale,
        setLocale,
        t,
        currency,
        setCurrency,
        formatPrice,
        cart,
        addToBag,
        updateQty,
        removeItem,
        clearCart,
        subtotalSar,
        shippingSar,
        totalSar,
        bagCount,
        bagOpen,
        setBagOpen,
        checkoutOpen,
        setCheckoutOpen,
        searchOpen,
        setSearchOpen,
        activeLegalDoc,
        setActiveLegalDoc,
        atelierPresetName,
        setAtelierPresetName,
        atelierPresetFinish,
        setAtelierPresetFinish,
        toastMsg,
        showToast,
        serverConfig,
        consent,
        cookieModalOpen,
        setCookieModalOpen,
        saveConsent,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
