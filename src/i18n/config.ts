export const SUPPORTED_LANGUAGES = ["en", "ar", "ckb"] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const LANGUAGE_NAMES: Record<SupportedLanguage, string> = {
  en: "English",
  ar: "العربية",
  ckb: "کوردی",
};

export const LANGUAGE_FLAGS: Record<SupportedLanguage, string> = {
  en: "🇬🇧",
  ar: "🇸🇦",
  ckb: "🌐",
};

export const RTL_LANGUAGES: readonly SupportedLanguage[] = ["ar", "ckb"];

export const NAMESPACES = [
  "common",
  "auth",
  "dashboard",
  "vendors",
  "booking",
  "messages",
  "profile",
  "reviews",
  "search",
  "admin",
] as const;
export type Namespace = (typeof NAMESPACES)[number];

export const DEFAULT_NAMESPACE: Namespace = "common";
export const FALLBACK_LANGUAGE: SupportedLanguage = "en";
export const LANGUAGE_STORAGE_KEY = "evently_lang";

export function isRtl(lang: string): boolean {
  return (RTL_LANGUAGES as readonly string[]).includes(lang);
}
