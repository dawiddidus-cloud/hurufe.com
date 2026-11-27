export type Locale = "en" | "ar";
export type CurrencyCode = "SAR" | "AED" | "USD" | "EUR" | "GBP";
export type FinishId = "gold_18k_vermeil" | "rose_18k_vermeil" | "sterling_925";
export type ScriptId = "naskh" | "ruqaa" | "kufi";
export type ChainId = "40cm" | "45cm" | "50cm";

export interface CurrencyConfig {
  code: CurrencyCode;
  rateFromSar: number;
  symbol: string;
  nameEn: string;
  nameAr: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  SAR: { code: "SAR", rateFromSar: 1, symbol: "SAR", nameEn: "Saudi Riyal", nameAr: "ريال سعودي" },
  AED: { code: "AED", rateFromSar: 0.98, symbol: "AED", nameEn: "UAE Dirham", nameAr: "درهم إماراتي" },
  USD: { code: "USD", rateFromSar: 0.2666, symbol: "$", nameEn: "US Dollar", nameAr: "دولار أمريكي" },
  EUR: { code: "EUR", rateFromSar: 0.248, symbol: "€", nameEn: "Euro", nameAr: "يورو" },
  GBP: { code: "GBP", rateFromSar: 0.211, symbol: "£", nameEn: "British Pound", nameAr: "جنيه إسترليني" },
};

export const PRODUCT_SKU = "signature-arabic-name-necklace";
export const BASE_PRICE_SAR = 189;
export const FREE_SHIPPING_THRESHOLD_SAR = 350;
export const STANDARD_SHIPPING_SAR = 29;

export interface FinishMeta {
  id: FinishId;
  surchargeSar: number;
  swatchGradient: string;
  svgStops: [string, string, string, string];
  labelEn: string;
  labelAr: string;
  metalSpecEn: string;
  metalSpecAr: string;
}

export const FINISHES: FinishMeta[] = [
  {
    id: "gold_18k_vermeil",
    surchargeSar: 0,
    swatchGradient: "linear-gradient(135deg, #F3E2BA 0%, #C5A46D 48%, #7F6335 100%)",
    svgStops: ["#F6E6C2", "#D5B57B", "#B38E52", "#6F5428"],
    labelEn: "18K Gold Vermeil",
    labelAr: "ذهب فيرميل عيار ١٨",
    metalSpecEn: "2.5-micron 18K yellow gold over solid 925 sterling silver",
    metalSpecAr: "طلاء ذهب أصفر عيار ١٨ بسماكة ٢.٥ ميكرون فوق فضة ٩٢٥ خالصة",
  },
  {
    id: "rose_18k_vermeil",
    surchargeSar: 0,
    swatchGradient: "linear-gradient(135deg, #F4D2C7 0%, #D19784 50%, #8A5848 100%)",
    svgStops: ["#F7DDD3", "#DBA18E", "#B87865", "#764638"],
    labelEn: "18K Rose Gold Vermeil",
    labelAr: "ذهب وردي عيار ١٨",
    metalSpecEn: "2.5-micron 18K rose gold over solid 925 sterling silver",
    metalSpecAr: "طلاء ذهب وردي عيار ١٨ بسماكة ٢.٥ ميكرون فوق فضة ٩٢٥ خالصة",
  },
  {
    id: "sterling_925",
    surchargeSar: -20,
    swatchGradient: "linear-gradient(135deg, #FFFFFF 0%, #D0D2D6 48%, #7C8087 100%)",
    svgStops: ["#FFFFFF", "#E2E4E8", "#AFB4BC", "#636870"],
    labelEn: "925 Sterling Silver",
    labelAr: "فضة إسترلينية ٩٢٥",
    metalSpecEn: "Hallmarked solid 925 sterling silver with anti-tarnish rhodium finish",
    metalSpecAr: "فضة إسترلينية خالصة عيار ٩٢٥ بطلاء الروديوم المقاوم للأكسدة",
  },
];

export interface ScriptMeta {
  id: ScriptId;
  fontFamily: string;
  labelEn: string;
  labelAr: string;
  noteEn: string;
  noteAr: string;
}

export const SCRIPTS: ScriptMeta[] = [
  {
    id: "naskh",
    fontFamily: '"Amiri", serif',
    labelEn: "Classic Naskh",
    labelAr: "خط النسخ الكلاسيكي",
    noteEn: "Balanced classical poise with fluid ligatures",
    noteAr: "توازن كلاسيكي رفيع وانسيابية ناعمة",
  },
  {
    id: "ruqaa",
    fontFamily: '"Aref Ruqaa", serif',
    labelEn: "Artisanal Ruqaa",
    labelAr: "خط الرقعة اليدوي",
    noteEn: "Expressive calligraphic sweep inspired by reed-pen manuscripts",
    noteAr: "انحناءات فنية مستلهمة من المخطوطات اليدوية",
  },
  {
    id: "kufi",
    fontFamily: '"Reem Kufi", sans-serif',
    labelEn: "Architectural Kufi",
    labelAr: "الخط الكوفي الهندسي",
    noteEn: "Clean geometric symmetry for modern minimalism",
    noteAr: "هندسة معمارية واضحة لإطلالة عصرية",
  },
];

export interface ChainMeta {
  id: ChainId;
  surchargeSar: number;
  labelEn: string;
  labelAr: string;
  dropPx: number;
  fitEn: string;
  fitAr: string;
}

export const CHAINS: ChainMeta[] = [
  {
    id: "40cm",
    surchargeSar: 0,
    labelEn: "40 cm",
    labelAr: "٤٠ سم",
    dropPx: 68,
    fitEn: "Collarbone — sits delicately at the base of the neck",
    fitAr: "على التّرقوة — يستقر برقة عند قاعدة العنق",
  },
  {
    id: "45cm",
    surchargeSar: 0,
    labelEn: "45 cm",
    labelAr: "٤٥ سم",
    dropPx: 88,
    fitEn: "Signature — timeless everyday drape just below the collarbone",
    fitAr: "المقاس الكلاسيكي — الطول المثالي للإطلالة اليومية",
  },
  {
    id: "50cm",
    surchargeSar: 15,
    labelEn: "50 cm",
    labelAr: "٥٠ سم",
    dropPx: 112,
    fitEn: "Layered — elongated silhouette ideal for layering",
    fitAr: "الطويل — مثالي للتنسيق مع عقود أخرى",
  },
];

export const INSPIRATION_NAMES = [
  { ar: "نور", translit: "Noor", meaningEn: "Light" },
  { ar: "ليلى", translit: "Layla", meaningEn: "Night beauty" },
  { ar: "سارة", translit: "Sara", meaningEn: "Joy & nobility" },
  { ar: "عمر", translit: "Omar", meaningEn: "Flourishing life" },
  { ar: "مريم", translit: "Maryam", meaningEn: "Beloved" },
  { ar: "ياسمين", translit: "Yasmin", meaningEn: "Jasmine flower" },
];

export const GALLERY_MEDIA = [
  {
    id: "velvet",
    src: "/images/gallery-velvet.webp",
    altEn: "Signature 18K Gold Arabic Name Necklace on matte obsidian velvet",
    altAr: "عقد الاسم العربي من الذهب عيار ١٨ على مخمل أسود مطفي",
    captionEn: "Obsidian Velvet Study",
    captionAr: "على المخمل الأسود",
  },
  {
    id: "worn",
    src: "/images/gallery-worn.webp",
    altEn: "Collarbone editorial view of the HURUFÉ Arabic name necklace in golden hour light",
    altAr: "إطلالة ارتداء عقد حروف الذهبي عند ضوء الغروب",
    captionEn: "On the Collarbone",
    captionAr: "إطلالة الارتداء",
  },
  {
    id: "detail",
    src: "/images/gallery-detail.webp",
    altEn: "Macro photograph of diamond-cut cable links and clasp on travertine stone",
    altAr: "لقطة مقربة لحلقات السلسلة والقفل المصقول بدقة",
    captionEn: "Diamond-Cut Craft",
    captionAr: "تفاصيل الصياغة",
  },
  {
    id: "box",
    src: "/images/gallery-box.webp",
    altEn: "HURUFÉ charcoal suede presentation box with champagne trim on limestone",
    altAr: "علبة التقديم الفاخرة من الشامواه الفحمي",
    captionEn: "Maison Presentation",
    captionAr: "علبة التقديم",
  },
];
