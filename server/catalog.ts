export interface CatalogProduct {
  id: string;
  title: string;
  basePriceHalalas: number;
  currency: "SAR";
  available: boolean;
  freeShippingThresholdHalalas: number;
  standardShippingHalalas: number;
}

export interface FinishOption {
  id: "gold_18k_vermeil" | "rose_18k_vermeil" | "sterling_925";
  labelEn: string;
  labelAr: string;
  surchargeHalalas: number;
}

export interface ScriptOption {
  id: "naskh" | "ruqaa" | "kufi";
  labelEn: string;
  labelAr: string;
  surchargeHalalas: number;
}

export interface ChainOption {
  id: "40cm" | "45cm" | "50cm";
  labelEn: string;
  labelAr: string;
  surchargeHalalas: number;
}

export const SIGNATURE_PRODUCT: CatalogProduct = {
  id: "signature-arabic-name-necklace",
  title: "The Signature Arabic Name Necklace",
  basePriceHalalas: 18900, // 189.00 SAR
  currency: "SAR",
  available: true,
  freeShippingThresholdHalalas: 35000, // Free shipping over 350.00 SAR
  standardShippingHalalas: 2900, // 29.00 SAR
};

export const FINISH_OPTIONS: Record<FinishOption["id"], FinishOption> = {
  gold_18k_vermeil: {
    id: "gold_18k_vermeil",
    labelEn: "18K Gold Vermeil",
    labelAr: "ذهب فيرميل عيار ١٨",
    surchargeHalalas: 0,
  },
  rose_18k_vermeil: {
    id: "rose_18k_vermeil",
    labelEn: "18K Rose Gold Vermeil",
    labelAr: "ذهب وردي عيار ١٨",
    surchargeHalalas: 0,
  },
  sterling_925: {
    id: "sterling_925",
    labelEn: "925 Sterling Silver",
    labelAr: "فضة إسترلينية ٩٢٥",
    surchargeHalalas: -2000, // 169.00 SAR
  },
};

export const SCRIPT_OPTIONS: Record<ScriptOption["id"], ScriptOption> = {
  naskh: {
    id: "naskh",
    labelEn: "Classic Naskh",
    labelAr: "خط النسخ الكلاسيكي",
    surchargeHalalas: 0,
  },
  ruqaa: {
    id: "ruqaa",
    labelEn: "Artisanal Ruqaa",
    labelAr: "خط الرقعة اليدوي",
    surchargeHalalas: 0,
  },
  kufi: {
    id: "kufi",
    labelEn: "Architectural Kufi",
    labelAr: "الخط الكوفي الهندسي",
    surchargeHalalas: 0,
  },
};

export const CHAIN_OPTIONS: Record<ChainOption["id"], ChainOption> = {
  "40cm": {
    id: "40cm",
    labelEn: "40 cm (Collarbone)",
    labelAr: "٤٠ سم (التّرقوة)",
    surchargeHalalas: 0,
  },
  "45cm": {
    id: "45cm",
    labelEn: "45 cm (Signature)",
    labelAr: "٤٥ سم (الكلاسيكي)",
    surchargeHalalas: 0,
  },
  "50cm": {
    id: "50cm",
    labelEn: "50 cm (Layered)",
    labelAr: "٥٠ سم (الطويل)",
    surchargeHalalas: 1500, // +15.00 SAR
  },
};

export const ARABIC_LETTER_REGEX = /[\u0600-\u06FF]/;
export const ALLOWED_ARABIC_NAME_REGEX = /^[\u0600-\u06FF\u0750-\u077F\s\u200C\u0640]+$/;

export function validateArabicName(raw: string): { valid: boolean; cleaned: string; reason?: string } {
  const cleaned = raw.trim().replace(/\s+/g, " ");
  if (cleaned.length < 2 || cleaned.length > 20) {
    return { valid: false, cleaned, reason: "Name must be between 2 and 20 characters." };
  }
  if (!ARABIC_LETTER_REGEX.test(cleaned) || !ALLOWED_ARABIC_NAME_REGEX.test(cleaned)) {
    return {
      valid: false,
      cleaned,
      reason: "Please enter the name using Arabic script characters only.",
    };
  }
  return { valid: true, cleaned };
}

export interface RequestedCartItem {
  productId: string;
  arabicName: string;
  script: ScriptOption["id"];
  finish: FinishOption["id"];
  chain: ChainOption["id"];
  quantity: number;
  spellingConfirmed: boolean;
}

export interface PricedOrderItem extends RequestedCartItem {
  unitPriceHalalas: number;
  lineTotalHalalas: number;
  title: string;
}

export function priceOrderItems(items: RequestedCartItem[]): {
  pricedItems: PricedOrderItem[];
  subtotalHalalas: number;
  shippingHalalas: number;
  totalHalalas: number;
} {
  if (!SIGNATURE_PRODUCT.available) {
    throw new Error("Product is currently unavailable.");
  }

  const pricedItems: PricedOrderItem[] = items.map((item) => {
    if (item.productId !== SIGNATURE_PRODUCT.id) {
      throw new Error(`Unknown product SKU: ${item.productId}`);
    }
    if (!item.spellingConfirmed) {
      throw new Error("Exact Arabic spelling confirmation is required for every piece.");
    }
    const nameCheck = validateArabicName(item.arabicName);
    if (!nameCheck.valid) {
      throw new Error(nameCheck.reason ?? "Invalid Arabic name.");
    }

    const finish = FINISH_OPTIONS[item.finish];
    const script = SCRIPT_OPTIONS[item.script];
    const chain = CHAIN_OPTIONS[item.chain];
    if (!finish || !script || !chain) {
      throw new Error("Invalid personalization option selected.");
    }

    const unitPriceHalalas =
      SIGNATURE_PRODUCT.basePriceHalalas +
      finish.surchargeHalalas +
      script.surchargeHalalas +
      chain.surchargeHalalas;

    if (unitPriceHalalas <= 0) {
      throw new Error("Computed unit price must be positive.");
    }

    return {
      ...item,
      arabicName: nameCheck.cleaned,
      unitPriceHalalas,
      lineTotalHalalas: unitPriceHalalas * item.quantity,
      title: `${SIGNATURE_PRODUCT.title} — ${finish.labelEn} (${script.labelEn}, ${chain.id})`,
    };
  });

  const subtotalHalalas = pricedItems.reduce((sum, i) => sum + i.lineTotalHalalas, 0);
  const shippingHalalas =
    subtotalHalalas >= SIGNATURE_PRODUCT.freeShippingThresholdHalalas
      ? 0
      : SIGNATURE_PRODUCT.standardShippingHalalas;
  const totalHalalas = subtotalHalalas + shippingHalalas;

  return { pricedItems, subtotalHalalas, shippingHalalas, totalHalalas };
}
