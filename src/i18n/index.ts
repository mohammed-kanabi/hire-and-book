import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";

import {
  DEFAULT_NAMESPACE,
  FALLBACK_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  NAMESPACES,
  SUPPORTED_LANGUAGES,
  isRtl,
} from "./config";

import enCommon from "./locales/en/common.json";
import enAuth from "./locales/en/auth.json";
import arCommon from "./locales/ar/common.json";
import arAuth from "./locales/ar/auth.json";
import ckbCommon from "./locales/ckb/common.json";
import ckbAuth from "./locales/ckb/auth.json";

export { SUPPORTED_LANGUAGES, isRtl };
export type { SupportedLanguage } from "./config";

const resources = {
  en: { common: enCommon, auth: enAuth },
  ar: { common: arCommon, auth: arAuth },
  ckb: { common: ckbCommon, auth: ckbAuth },
} as const;

if (!i18n.isInitialized) {
  void i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
      resources,
      fallbackLng: FALLBACK_LANGUAGE,
      supportedLngs: [...SUPPORTED_LANGUAGES],
      defaultNS: DEFAULT_NAMESPACE,
      ns: [...NAMESPACES],
      interpolation: { escapeValue: false },
      detection: {
        order: ["localStorage", "navigator", "htmlTag"],
        caches: ["localStorage"],
        lookupLocalStorage: LANGUAGE_STORAGE_KEY,
      },
      react: { useSuspense: false },
    });
}

export default i18n;
