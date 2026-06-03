import { useCallback } from "react";
import { useTranslation } from "react-i18next";

import {
  FALLBACK_LANGUAGE,
  type Namespace,
  type SupportedLanguage,
  isRtl,
} from "@/i18n/config";

export interface UseTranslateResult {
  t: ReturnType<typeof useTranslation>["t"];
  i18n: ReturnType<typeof useTranslation>["i18n"];
  currentLang: SupportedLanguage;
  changeLanguage: (lang: SupportedLanguage) => Promise<void>;
  isRTL: boolean;
}

export function useTranslate(ns?: Namespace | Namespace[]): UseTranslateResult {
  const { t, i18n } = useTranslation(ns);
  const currentLang = (i18n.resolvedLanguage ?? i18n.language ?? FALLBACK_LANGUAGE) as SupportedLanguage;
  const changeLanguage = useCallback(
    async (lang: SupportedLanguage) => {
      await i18n.changeLanguage(lang);
    },
    [i18n],
  );
  return {
    t,
    i18n,
    currentLang,
    changeLanguage,
    isRTL: isRtl(currentLang),
  };
}
