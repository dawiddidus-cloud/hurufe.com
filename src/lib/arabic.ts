export const ARABIC_CHAR_REGEX = /[\u0600-\u06FF]/;
export const ARABIC_ONLY_REGEX = /^[\u0600-\u06FF\u0750-\u077F\s\u200C\u0640]+$/;

export function isValidArabicName(input: string): boolean {
  const cleaned = input.trim().replace(/\s+/g, " ");
  if (cleaned.length < 2 || cleaned.length > 20) return false;
  return ARABIC_CHAR_REGEX.test(cleaned) && ARABIC_ONLY_REGEX.test(cleaned);
}

export const ARABIC_KEYBOARD_ROWS = [
  ["ض", "ص", "ث", "ق", "ف", "غ", "ع", "ه", "خ", "ح", "ج", "د"],
  ["ش", "س", "ي", "ب", "ل", "ا", "ت", "ن", "م", "ك", "ط", "ة"],
  ["ئ", "ء", "ؤ", "ر", "لا", "ى", "و", "ز", "ظ", "ذ", "أ", "إ"],
];
